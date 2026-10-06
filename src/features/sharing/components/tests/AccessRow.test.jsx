import React from "react";
import {afterEach, beforeEach, describe, expect, test, vi} from "vitest";
import {fireEvent, render, screen, waitFor} from "@testing-library/react";
import {ToastContainer, toast} from "react-toastify";
import ExistingAccessRow from "../AccessRow";
import {updateDependent} from "../../../../services/firebase/dependents";
import {updateUser} from "../../../../services/firebase/accounts";
import {caretaker, dependent} from "../../../../tests/fixtures";

vi.mock("../../../../services/firebase/auth", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/accounts", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/dependents", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/sharing", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/storage", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../hooks/useAuthState", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../hooks/useDbData", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);

const renderAccess = (userRecord = caretaker, record = dependent) => {
    const close = vi.fn();
    render(<>
        <ToastContainer/>
        <ExistingAccessRow allUsers={{[caretaker.id]: userRecord}}
            caretaker={dependent.caretakers[0]} dependent={record}
            handleModalState={close}/>
    </>);
    return close;
};

const terminate = () => {
    fireEvent.click(screen.getByRole("button", {name: "Terminate Access"}));
    fireEvent.click(screen.getByRole("button", {name: "Confirm"}));
};

beforeEach(() => {
    vi.clearAllMocks();
    updateUser.mockResolvedValue(true);
    updateDependent.mockResolvedValue(true);
});

afterEach(() => {
    toast.dismiss();
});

describe("caretaker access termination", () => {
    test("termination handles keyed caretaker, client and in-care lists", async () => {
        renderAccess({...caretaker,
            clients: {2: caretaker.clients[0], 5: {id: "other-child", permissions: ["basic"]}},
            currentlyInCare: {2: dependent.id, 5: "other-child"},
        }, {...dependent, caretakers: {3: dependent.caretakers[0]}});
        terminate();

        await screen.findByText("Successfully terminated access!");
        expect(updateUser).toHaveBeenCalledWith({
            clients: [{id: "other-child", permissions: ["basic"]}],
            currentlyInCare: ["other-child"],
        }, caretaker.id);
        expect(updateDependent).toHaveBeenCalledWith({caretakers: []}, dependent.id);
    });
    test("removes access when the caretaker has never picked up a child", async () => {
        const close = renderAccess();
        terminate();

        expect(await screen.findByText("Successfully terminated access!")).toBeDefined();
        expect(updateUser).toHaveBeenCalledWith(
            expect.objectContaining({clients: [], currentlyInCare: []}), caretaker.id
        );
        expect(updateDependent).toHaveBeenCalledWith(
            expect.objectContaining({caretakers: []}), dependent.id
        );
        expect(close).toHaveBeenCalledWith(false);
    });

    test("preserves care and client links for other children", async () => {
        renderAccess({...caretaker,
            clients: [...caretaker.clients, {id: "other-child", permissions: ["emergency"]}],
            currentlyInCare: [dependent.id, "other-child"],
        });
        terminate();

        await screen.findByText("Successfully terminated access!");
        expect(updateUser).toHaveBeenCalledWith(
            expect.objectContaining({
                clients: [{id: "other-child", permissions: ["emergency"]}],
                currentlyInCare: ["other-child"],
            }), caretaker.id
        );
    });

    test("does not update the dependent after the caretaker write fails", async () => {
        updateUser.mockResolvedValue(false);
        const close = renderAccess({...caretaker, currentlyInCare: []});
        terminate();

        expect(await screen.findByText(/Something went wrong/i)).toBeDefined();
        expect(updateDependent).not.toHaveBeenCalled();
        expect(close).not.toHaveBeenCalled();
    });

    test("prevents repeat confirmation while saving", async () => {
        updateUser.mockReturnValue(new Promise(() => {}));
        renderAccess({...caretaker, currentlyInCare: []});
        terminate();
        await waitFor(() => expect(updateUser).toHaveBeenCalledTimes(1));
        const confirm = screen.getByRole("button", {name: "Confirm"});
        fireEvent.click(confirm);

        expect(confirm.disabled).toBe(true);
        expect(updateUser).toHaveBeenCalledTimes(1);
    });

    test("shows failure and enables retry when a service rejects", async () => {
        updateUser.mockRejectedValue(new Error("Offline"));
        renderAccess({...caretaker, currentlyInCare: []});
        terminate();

        expect(await screen.findByText(/Something went wrong/i)).toBeDefined();
        expect(screen.getByRole("button", {name: "Confirm"}).disabled).toBe(false);
        expect(updateDependent).not.toHaveBeenCalled();
    });
});

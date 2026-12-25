import React from "react";
import {afterEach, beforeEach, describe, expect, test, vi} from "vitest";
import {fireEvent, render, screen, waitFor} from "@testing-library/react";
import {ToastContainer, toast} from "react-toastify";
import ExistingAccessRow from "../AccessRow";
import {updateDependent} from "../../../../services/firebase/dependents";
import {updateUser} from "../../../../services/firebase/accounts";
import {caretaker, dependent, owner} from "../../../../tests/fixtures";
import {SessionFixture} from "../../../../tests/SessionFixture";

vi.mock("../../../../services/firebase/auth", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/accounts", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/dependents", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/sharing", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/notifications", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/storage", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../hooks/useDbData", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);

const renderAccess = (userRecord = caretaker, record = dependent) => {
    const close = vi.fn();
    render(<SessionFixture user={{uid: owner.id}} allUsers={{[caretaker.id]: userRecord}}>
        <ToastContainer/>
        <ExistingAccessRow caretaker={dependent.caretakers[0]} dependent={record} onRevoked={close}/>
    </SessionFixture>);
    return close;
};

const terminate = () => {
    fireEvent.click(screen.getByRole("button", {name: "Remove Access"}));
    fireEvent.click(screen.getByRole("button", {name: "Remove"}));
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

        await screen.findByText("Access removed");
        expect(updateUser).toHaveBeenCalledWith({
            clients: [{id: "other-child", permissions: ["basic"]}],
            currentlyInCare: ["other-child"],
        }, caretaker.id);
        expect(updateDependent).toHaveBeenCalledWith({caretakers: []}, dependent.id);
    });
    test("removes access when the caretaker has never picked up a child", async () => {
        const close = renderAccess();
        terminate();

        expect(await screen.findByText("Access removed")).toBeDefined();
        expect(updateUser).toHaveBeenCalledWith(
            expect.objectContaining({clients: [], currentlyInCare: []}), caretaker.id
        );
        expect(updateDependent).toHaveBeenCalledWith(
            expect.objectContaining({caretakers: []}), dependent.id
        );
        expect(close).toHaveBeenCalledTimes(1);
    });

    test("preserves care and client links for other children", async () => {
        renderAccess({...caretaker,
            clients: [...caretaker.clients, {id: "other-child", permissions: ["emergency"]}],
            currentlyInCare: [dependent.id, "other-child"],
        });
        terminate();

        await screen.findByText("Access removed");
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
        const confirm = screen.getByRole("button", {name: "Remove"});
        fireEvent.click(confirm);

        expect(confirm.disabled).toBe(true);
        expect(updateUser).toHaveBeenCalledTimes(1);
    });

    test("shows failure and enables retry when a write fails", async () => {
        updateUser.mockResolvedValue(false);
        renderAccess({...caretaker, currentlyInCare: []});
        terminate();

        expect(await screen.findByText(/Something went wrong/i)).toBeDefined();
        expect(screen.getByRole("button", {name: "Remove"}).disabled).toBe(false);
        expect(updateDependent).not.toHaveBeenCalled();
    });
});

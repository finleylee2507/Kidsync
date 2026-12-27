import React from "react";
import {afterEach, beforeEach, describe, expect, test, vi} from "vitest";
import {fireEvent, render, screen, waitFor} from "@testing-library/react";
import {ToastContainer, toast} from "react-toastify";
import ExistingAccessRow from "../AccessRow";
import {removeAccess} from "../../../../services/firebase/sharing";
import {caretaker, dependent} from "../../../../tests/fixtures";
import {serveTables} from "../../../../tests/firebaseMock";

vi.mock("../../../../services/firebase/auth", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/accounts", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/dependents", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/sharing", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/notifications", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/storage", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../hooks/useDbData", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);

const renderAccess = () => {
    const close = vi.fn();
    render(<>
        <ToastContainer/>
        <ExistingAccessRow caretakerId={caretaker.id} link={dependent.caretakers[caretaker.id]}
            dependent={dependent} onRevoked={close}/>
    </>);
    return close;
};

const terminate = () => {
    fireEvent.click(screen.getByRole("button", {name: "Remove Access"}));
    fireEvent.click(screen.getByRole("button", {name: "Remove"}));
};

beforeEach(() => {
    vi.clearAllMocks();
    serveTables({users: {[caretaker.id]: caretaker}});
    removeAccess.mockResolvedValue(true);
});

afterEach(() => {
    toast.dismiss();
});

describe("caretaker access termination", () => {
    test("removes access and closes the dialog", async () => {
        const close = renderAccess();
        terminate();

        expect(await screen.findByText("Access removed")).toBeDefined();
        expect(removeAccess).toHaveBeenCalledWith({childId: dependent.id, caretakerId: caretaker.id});
        expect(close).toHaveBeenCalledTimes(1);
    });

    test("prevents repeat confirmation while saving", async () => {
        removeAccess.mockReturnValue(new Promise(() => {}));
        renderAccess();
        terminate();
        await waitFor(() => expect(removeAccess).toHaveBeenCalledTimes(1));
        const confirm = screen.getByRole("button", {name: "Remove"});
        fireEvent.click(confirm);

        expect(confirm.disabled).toBe(true);
        expect(removeAccess).toHaveBeenCalledTimes(1);
    });

    test("shows failure and enables retry when the write fails", async () => {
        removeAccess.mockResolvedValue(false);
        const close = renderAccess();
        terminate();

        expect(await screen.findByText(/Something went wrong/i)).toBeDefined();
        expect(screen.getByRole("button", {name: "Remove"}).disabled).toBe(false);
        expect(close).not.toHaveBeenCalled();
    });
});

import React from "react";
import {beforeEach, describe, expect, test, vi} from "vitest";
import {act, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {toast} from "react-toastify";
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

const renderRow = (user = caretaker, child = dependent) => render(
    <ExistingAccessRow allUsers={{[caretaker.id]: user}} dependent={child}
        caretaker={dependent.caretakers[0]} handleModalState={vi.fn()}/>
);

beforeEach(() => {
    vi.clearAllMocks();
    updateDependent.mockResolvedValue(true);
    updateUser.mockResolvedValue(true);
});

describe("updating shared access", () => {
    test("updates keyed grants without changing unrelated record fields", async () => {
        renderRow({...caretaker, clients: {3: caretaker.clients[0]}},
            {...dependent, caretakers: {4: dependent.caretakers[0]}});
        fireEvent.click(screen.getByRole("checkbox", {name: "Basic"}));
        await act(async () => fireEvent.click(screen.getByRole("button", {name: "Update Access"})));

        expect(updateDependent).toHaveBeenCalledWith({caretakers: [{
            ...dependent.caretakers[0], permissions: ["emergency", "basic"],
        }]}, "child-id");
        expect(updateUser).toHaveBeenCalledWith({clients: [{
            ...caretaker.clients[0], permissions: ["emergency", "basic"],
        }]}, "caretaker-id");
    });

    test("does not insert a null grant when the caretaker client link is gone", async () => {
        const error = vi.spyOn(toast, "error");
        renderRow({...caretaker, clients: []});
        await act(async () => fireEvent.click(screen.getByRole("button", {name: "Update Access"})));

        expect(updateUser).not.toHaveBeenCalled();
        expect(updateDependent).not.toHaveBeenCalled();
        expect(error).toHaveBeenCalled();
        error.mockRestore();
    });

    test("stops when the first write fails and allows a later retry", async () => {
        const success = vi.spyOn(toast, "success");
        updateDependent.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
        renderRow();
        await act(async () => fireEvent.click(screen.getByRole("button", {name: "Update Access"})));
        expect(updateUser).not.toHaveBeenCalled();
        expect(success).not.toHaveBeenCalled();

        await act(async () => fireEvent.click(screen.getByRole("button", {name: "Update Access"})));
        expect(updateUser).toHaveBeenCalledTimes(1);
        expect(success).toHaveBeenCalled();
        success.mockRestore();
    });

    test("blocks update and termination while an update is pending", async () => {
        let resolve;
        updateDependent.mockReturnValue(new Promise((done) => { resolve = done; }));
        renderRow();
        const update = screen.getByRole("button", {name: "Update Access"});
        fireEvent.click(update);
        fireEvent.click(update);

        expect(updateDependent).toHaveBeenCalledTimes(1);
        expect(update.disabled).toBe(true);
        expect(screen.getByRole("button", {name: "Terminate Access"}).disabled).toBe(true);
        await act(async () => resolve(true));
        await waitFor(() => expect(update.disabled).toBe(false));
    });
});

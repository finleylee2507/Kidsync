import React from "react";
import {beforeEach, describe, expect, test, vi} from "vitest";
import {act, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {toast} from "react-toastify";
import ExistingAccessRow from "../AccessRow";
import {saveAccess} from "../../../../services/firebase/sharing";
import {caretaker, dependent} from "../../../../tests/fixtures";
import {serveTables} from "../../../../tests/firebaseMock";

vi.mock("../../../../services/firebase/auth", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/accounts", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/dependents", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/sharing", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/notifications", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/storage", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../hooks/useDbData", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);

const link = dependent.caretakers[caretaker.id];
const renderRow = () => render(
    <ExistingAccessRow dependent={dependent} caretakerId={caretaker.id} link={link} onRevoked={vi.fn()}/>
);

beforeEach(() => {
    vi.clearAllMocks();
    serveTables({users: {[caretaker.id]: caretaker}});
    saveAccess.mockResolvedValue(true);
});

describe("updating shared access", () => {
    test("saves the ticked sections and keeps the relationship", async () => {
        renderRow();
        fireEvent.click(screen.getByRole("checkbox", {name: "Basic"}));
        await act(async () => fireEvent.click(screen.getByRole("button", {name: "Update Access"})));

        expect(saveAccess).toHaveBeenCalledWith({
            childId: "child-id",
            caretakerId: "caretaker-id",
            link: {...link, permissions: {emergency: true, basic: true}},
        });
    });

    test("shows no success when the write fails and allows a later retry", async () => {
        const success = vi.spyOn(toast, "success");
        saveAccess.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
        renderRow();
        await act(async () => fireEvent.click(screen.getByRole("button", {name: "Update Access"})));
        expect(success).not.toHaveBeenCalled();

        await act(async () => fireEvent.click(screen.getByRole("button", {name: "Update Access"})));
        expect(success).toHaveBeenCalled();
        success.mockRestore();
    });

    test("blocks update and termination while an update is pending", async () => {
        let resolve;
        saveAccess.mockReturnValue(new Promise((done) => { resolve = done; }));
        renderRow();
        const update = screen.getByRole("button", {name: "Update Access"});
        fireEvent.click(update);
        fireEvent.click(update);

        expect(saveAccess).toHaveBeenCalledTimes(1);
        expect(update.disabled).toBe(true);
        expect(screen.getByRole("button", {name: "Remove Access"}).disabled).toBe(true);
        await act(async () => resolve(true));
        await waitFor(() => expect(update.disabled).toBe(false));
    });
});

import React from "react";
import {describe, expect, test, vi} from "vitest";
import {render, screen} from "@testing-library/react";
import ExistingAccessModal from "../ManageAccessDialog";
import {caretaker, dependent} from "../../../../tests/fixtures";

vi.mock("../../../../services/firebase/auth", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/accounts", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/dependents", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/sharing", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/storage", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../hooks/useAuthState", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../hooks/useDbData", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);

const renderModal = (dependentRecord, allUsers = {[caretaker.id]: caretaker}) => {
    render(
        <ExistingAccessModal allUsers={allUsers} isOpen handleModalState={vi.fn()}
            dependent={dependentRecord}/>
    );
};

describe("existing access modal", () => {
    test("lists each caretaker the profile is shared with", () => {
        renderModal(dependent);

        expect(screen.getByText("Currently Sharing Sam Demo's Profile With:")).toBeDefined();
        expect(screen.getByText("Jordan Demo")).toBeDefined();
        expect(screen.getByText("Babysitter")).toBeDefined();
    });

    test("shows the empty state when nobody has access", () => {
        renderModal({...dependent, caretakers: undefined});

        expect(screen.getByText("No caretaker...")).toBeDefined();
    });

    test("skips a caretaker link whose user record was deleted", () => {
        renderModal({
            ...dependent,
            caretakers: [...dependent.caretakers, {id: "ghost-id", permissions: ["emergency"], relationship: "Doctor"}],
        });

        expect(screen.getByText("Jordan Demo")).toBeDefined();
        expect(screen.queryByText("Doctor")).toBeNull();
    });

    test("supports Firebase's keyed-object form of caretaker links", () => {
        renderModal({...dependent, caretakers: {4: dependent.caretakers[0]}});

        expect(screen.getByText("Jordan Demo")).toBeDefined();
    });

    test("does not log caretaker records to the console", () => {
        const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
        renderModal(dependent);

        const loggedText = logSpy.mock.calls.flat().map((value) => JSON.stringify(value)).join(" ");
        // Restore only this spy; restoreAllMocks would also remove the matchMedia shim.
        logSpy.mockRestore();
        expect(loggedText).not.toContain(caretaker.id);
    });
});

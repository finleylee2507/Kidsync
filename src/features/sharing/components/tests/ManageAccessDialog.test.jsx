import React from "react";
import {describe, expect, test, vi} from "vitest";
import {render, screen} from "@testing-library/react";
import ExistingAccessModal from "../ManageAccessDialog";
import {caretaker, dependent} from "../../../../tests/fixtures";
import {serveTables} from "../../../../tests/firebaseMock";

vi.mock("../../../../services/firebase/auth", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/accounts", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/dependents", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/sharing", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/notifications", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/storage", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../hooks/useDbData", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);

const renderModal = (dependentRecord) => {
    serveTables({users: {[caretaker.id]: caretaker}});
    render(<ExistingAccessModal opened onClose={vi.fn()} dependent={dependentRecord}/>);
};

describe("existing access modal", () => {
    test("lists each caretaker the profile is shared with", () => {
        renderModal(dependent);

        expect(screen.getByText("Who can see Sam's profile")).toBeDefined();
        expect(screen.getByText("Jordan Demo")).toBeDefined();
        expect(screen.getByText("Babysitter")).toBeDefined();
    });

    test("shows the empty state when nobody has access", () => {
        renderModal({...dependent, caretakers: undefined});

        expect(screen.getByText("Not shared with anyone yet")).toBeDefined();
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

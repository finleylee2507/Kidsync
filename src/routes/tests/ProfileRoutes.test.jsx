import React from "react";
import {afterEach, beforeEach, describe, expect, test, vi} from "vitest";
import {act, render, screen, waitFor} from "@testing-library/react";
import {toast} from "react-toastify";
import App from "../../App";
import {useAuthState} from "../../hooks/useAuthState";
import {useDbData} from "../../hooks/useDbData";
import {caretaker, dependent, owner} from "../../tests/fixtures";

vi.mock("../../services/firebase/auth", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/accounts", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/dependents", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/sharing", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/storage", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../hooks/useAuthState", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../hooks/useDbData", async () => (await import("../../tests/firebaseMock")).firebaseMock);

// A record with its identity and name, but no optional sections, files or reminders.
const repairable = {id: dependent.id, creator: owner.id, basic: {firstName: "Sam", lastName: "Demo"}};
let tables;

beforeEach(() => {
    vi.clearAllMocks();
    tables = {
        "/users": {[owner.id]: owner, [caretaker.id]: caretaker},
        "/dependents": {[dependent.id]: dependent},
        "/emailToID": {},
    };
    useAuthState.mockReturnValue({uid: owner.id, email: owner.email});
    useDbData.mockImplementation((path) => [tables[path], null]);
});

afterEach(() => {
    act(() => toast.dismiss());
});

describe("durable record routes with incomplete records", () => {
    test("a record without a basic section returns to a list that still renders", async () => {
        tables["/dependents"][dependent.id] = {id: dependent.id, creator: owner.id};
        window.history.replaceState({}, "", "/dependents/child-id");
        render(<App/>);

        await waitFor(() => expect(window.location.pathname).toBe("/dependents"));
        expect(screen.getByRole("alert").textContent).toMatch(/profile could not be opened/i);
        expect(screen.getByText("No dependent...")).toBeDefined();
        expect(screen.queryByText(/Oops! Something went wrong/)).toBeNull();
    });

    test("an owner can open a named record that is missing optional sections", () => {
        tables["/dependents"][dependent.id] = repairable;
        window.history.replaceState({}, "", "/dependents/child-id");
        render(<App/>);

        expect(window.location.pathname).toBe("/dependents/child-id");
        expect(screen.getByRole("button", {name: "Documents Upload"})).toBeDefined();
    });

    test("an owner can edit a named record that is missing optional sections", () => {
        tables["/dependents"][dependent.id] = repairable;
        window.history.replaceState({}, "", "/dependents/child-id/edit");
        render(<App/>);

        expect(window.location.pathname).toBe("/dependents/child-id/edit");
        expect(screen.getByLabelText(/first name/i).value).toBe("Sam");
    });

    test("a caretaker list skips an unnamed client record and its route returns safely", async () => {
        useAuthState.mockReturnValue({uid: caretaker.id, email: caretaker.email});
        tables["/dependents"][dependent.id] = {id: dependent.id, creator: owner.id, basic: {}};
        window.history.replaceState({}, "", "/clients/child-id");
        render(<App/>);

        await waitFor(() => expect(window.location.pathname).toBe("/clients"));
        expect(screen.getByText("No client...")).toBeDefined();
        expect(screen.queryByText(/Oops! Something went wrong/)).toBeNull();
    });
});

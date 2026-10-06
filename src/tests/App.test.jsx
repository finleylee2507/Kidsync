import React from "react";
import {afterEach, beforeEach, describe, expect, test, vi} from "vitest";
import {act, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {toast} from "react-toastify";
import App from "../App";
import {addNewUser, updateUser} from "../services/firebase/accounts";
import {subscribeToAuth} from "../services/firebase/auth";
import {__setAuthUser} from "./firebaseMock";
import {useDbData} from "../hooks/useDbData";
import {caretaker, dependent, owner} from "./fixtures";

// Mock the cloud boundary so this smoke test never initializes Firebase.
vi.mock("../services/firebase/auth", async () => (await import("./firebaseMock")).firebaseMock);
vi.mock("../services/firebase/accounts", async () => (await import("./firebaseMock")).firebaseMock);
vi.mock("../services/firebase/dependents", async () => (await import("./firebaseMock")).firebaseMock);
vi.mock("../services/firebase/sharing", async () => (await import("./firebaseMock")).firebaseMock);
vi.mock("../services/firebase/storage", async () => (await import("./firebaseMock")).firebaseMock);
vi.mock("../hooks/useDbData", async () => (await import("./firebaseMock")).firebaseMock);

let tables;

beforeEach(() => {
    vi.clearAllMocks();
    tables = {
        "/users": {[owner.id]: owner},
        "/dependents": {[dependent.id]: dependent},
        "/emailToID": {},
    };
    window.history.replaceState({}, "", "/home");
    __setAuthUser({uid: owner.id, email: owner.email});
    useDbData.mockImplementation((path) => [tables[path], null]);
});

afterEach(() => {
    act(() => toast.dismiss());
});

describe("Kidsync application", () => {
    test("redirects an initially ready signed-in session from sign-in to Home", async () => {
        window.history.replaceState({}, "", "/");
        render(<App/>);

        await waitFor(() => expect(window.location.pathname).toBe("/home"));
        expect(screen.getByText("Sam Demo")).toBeDefined();
    });
    test("does not subscribe to care or email tables on public reset pages", () => {
        window.history.replaceState({}, "", "/reset-password");
        render(<App/>);

        expect(screen.getByRole("button", {name: "Continue"})).toBeDefined();
        expect(useDbData.mock.calls.some(([path]) => path === "/dependents")).toBe(false);
        expect(useDbData.mock.calls.some(([path]) => path === "/emailToID")).toBe(false);
    });

    test("does not load the email directory on Home", () => {
        render(<App/>);

        expect(screen.getByText("Sam Demo")).toBeDefined();
        expect(useDbData.mock.calls.some(([path]) => path === "/emailToID")).toBe(false);
    });

    test("uses one auth listener when Home renders a client card", () => {
        tables["/users"][owner.id] = {
            ...owner,
            clients: [{id: dependent.id, permissions: ["emergency"]}],
            currentlyInCare: [dependent.id],
        };
        render(<App/>);

        expect(screen.getByRole("button", {name: "Drop Off"})).toBeDefined();
        expect(subscribeToAuth).toHaveBeenCalledTimes(1);
    });

    test("keeps the notification host mounted when navigating from Home to clients", () => {
        render(<App/>);
        const host = document.querySelector(".Toastify");

        fireEvent.click(screen.getByRole("link", {name: "My Clients"}));

        expect(window.location.pathname).toBe("/clients");
        expect(document.querySelector(".Toastify")).toBe(host);
    });

    test.each([
        "/home", "/dependents", "/clients", "/create-profile", "/profile-settings",
        "/dependents/child-id", "/clients/child-id", "/create-dependents-profile",
        "/dependents/child-id/edit",
    ])("redirects a signed-out visitor away from %s", async (path) => {
        __setAuthUser(null);
        window.history.replaceState({}, "", path);
        render(<App/>);

        expect(await screen.findByRole("button", {name: "Sign In", exact: true})).toBeDefined();
        expect(window.location.pathname).toBe("/");
        expect(screen.queryByText("Sam Demo")).toBeNull();
        expect(addNewUser).not.toHaveBeenCalled();
    });

    test("waits for authentication before mounting protected content", () => {
        __setAuthUser(undefined);
        render(<App/>);

        expect(screen.getByRole("status").textContent).toMatch(/sign.in/i);
        expect(screen.queryByText("Sam Demo")).toBeNull();
    });

    test("waits for the account record before rendering profile settings", () => {
        tables["/users"] = undefined;
        window.history.replaceState({}, "", "/profile-settings");
        render(<App/>);

        expect(screen.getByRole("status").textContent).toMatch(/account/i);
        expect(screen.queryByRole("button", {name: "Save"})).toBeNull();
    });

    test("shows loading rather than an empty family while dependent data is pending", () => {
        tables["/dependents"] = undefined;
        render(<App/>);

        expect(screen.getByRole("status").textContent).toMatch(/care information/i);
        expect(screen.queryByText("You have no dependent...")).toBeNull();
    });

    test("renders the page when delayed account and dependent data arrive", () => {
        tables["/users"] = undefined;
        tables["/dependents"] = undefined;
        const {rerender} = render(<App/>);
        expect(screen.getByRole("status")).toBeDefined();

        tables["/users"] = {[owner.id]: owner};
        tables["/dependents"] = {[dependent.id]: dependent};
        rerender(<App/>);

        expect(screen.getByText("Sam Demo")).toBeDefined();
        expect(screen.queryByRole("status")).toBeNull();
    });

    test.each(["/users", "/dependents"])("shows a readable error when %s fails", (path) => {
        useDbData.mockImplementation((value) => [
            tables[value], value === path ? new Error("Permission denied") : null,
        ]);
        render(<App/>);

        expect(screen.getByRole("alert").textContent).toMatch(/could not load/i);
        expect(screen.queryByText("Sam Demo")).toBeNull();
    });

    test("allows a loaded empty dependent table instead of spinning forever", () => {
        tables["/dependents"] = null;
        render(<App/>);

        expect(screen.getByText("You have no dependent...")).toBeDefined();
        expect(screen.queryByRole("status")).toBeNull();
    });

    test("returns a missing account record to sign-in and shows provisioning failure", async () => {
        tables["/users"] = {};
        addNewUser.mockResolvedValue(false);
        render(<App/>);

        expect(await screen.findByText(/couldn't finish setting up your account/i)).toBeDefined();
        expect(window.location.pathname).toBe("/");
    });

    test("waits for the email lookup before mounting profile sharing", () => {
        tables["/emailToID"] = undefined;
        window.history.replaceState({}, "", "/dependents");
        render(<App/>);

        expect(screen.getByRole("status").textContent).toMatch(/care information/i);
        expect(screen.queryByRole("button", {name: "Add Dependent"})).toBeNull();
    });

    test("shows a readable email-lookup failure instead of mounting a broken share form", () => {
        window.history.replaceState({}, "", "/dependents");
        useDbData.mockImplementation((path) => [tables[path],
            path === "/emailToID" ? new Error("Permission denied") : null,
        ]);
        render(<App/>);

        expect(screen.getByRole("alert").textContent).toMatch(/could not load/i);
        expect(screen.queryByRole("button", {name: "Add Dependent"})).toBeNull();
    });

    test("redirects an incomplete account to setup", async () => {
        tables["/users"] = {[owner.id]: {...owner, isProfileCompleted: false}};
        render(<App/>);

        await waitFor(() => expect(window.location.pathname).toBe("/create-profile"));
        expect(screen.getByRole("button", {name: "Create Account"})).toBeDefined();
        expect(screen.queryByText("Sam Demo")).toBeNull();
    });

    test("shows no client sections when current permissions are missing", () => {
        __setAuthUser({uid: caretaker.id});
        tables["/users"][caretaker.id] = {...caretaker, clients: [{id: dependent.id}]};
        window.history.replaceState({}, "", "/clients/child-id");
        render(<App/>);

        expect(screen.getByRole("status").textContent).toMatch(/no profile information/i);
        expect(screen.queryByRole("button", {name: "Basic Information"})).toBeNull();
    });

    test("shows a useful page for an unknown URL", () => {
        window.history.replaceState({}, "", "/unknown-page");
        render(<App/>);

        expect(screen.getByRole("heading", {name: "Page not found"})).toBeDefined();
        expect(screen.getByRole("link", {name: "Go to Home"}).getAttribute("href"))
            .toBe("/home");
    });

    test("keeps profile-save feedback visible after navigating Home", async () => {
        updateUser.mockResolvedValue(true);
        window.history.replaceState({}, "", "/profile-settings");
        render(<App/>);
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
        });

        fireEvent.click(screen.getByRole("button", {name: "Save"}));

        expect(await screen.findByText("Successfully updated profile!")).toBeDefined();
        expect(window.location.pathname).toBe("/home");
        expect(screen.getByText("Sam Demo")).toBeDefined();
    });

    test("does not print account data to the browser console", () => {
        const log = vi.spyOn(console, "log");
        try {
            render(<App/>);
            const output = log.mock.calls.map((args) => JSON.stringify(args)).join(" ");
            expect(output).not.toContain("alex@example.test");
            expect(output).not.toContain("15550101000");
        } finally {
            log.mockRestore();
        }
    });

    test("opens an owner profile from its durable URL without router state", () => {
        window.history.replaceState({}, "", "/dependents/child-id");
        render(<App/>);

        expect(screen.getByRole("button", {name: "Emergency Information"})).toBeDefined();
        expect(screen.getAllByText("Sam Demo").length).toBeGreaterThan(0);
    });

    test("prefills an edit form from its durable URL", () => {
        window.history.replaceState({}, "", "/dependents/child-id/edit");
        render(<App/>);

        expect(screen.getByLabelText(/first name/i).value).toBe("Sam");
    });

    test("waits for the requested profile record to load", () => {
        tables["/dependents"] = undefined;
        window.history.replaceState({}, "", "/dependents/child-id");
        render(<App/>);

        expect(screen.getByRole("status").textContent).toMatch(/care information/i);
        expect(screen.queryByRole("button", {name: "Emergency Information"})).toBeNull();
    });

    test("shows a profile read error without rendering its sections", () => {
        useDbData.mockImplementation((path) => [tables[path],
            path === "/dependents" ? new Error("Offline") : null,
        ]);
        window.history.replaceState({}, "", "/dependents/child-id");
        render(<App/>);

        expect(screen.getByRole("alert").textContent).toMatch(/could not load/i);
        expect(screen.queryByRole("button", {name: "Emergency Information"})).toBeNull();
    });

    test.each(["missing", "wrong-owner", "unlinked", "malformed-reminder"])(
        "returns an unavailable durable owner profile to the list (%s)", async (kind) => {
            if (kind === "missing") {
                tables["/dependents"] = {};
            } else if (kind === "wrong-owner") {
                tables["/dependents"][dependent.id] = {...dependent, creator: "someone-else"};
            } else if (kind === "unlinked") {
                tables["/users"][owner.id] = {...owner, dependents: []};
            } else {
                tables["/dependents"][dependent.id] = {...dependent, reminders: [null]};
            }
            window.history.replaceState({}, "", "/dependents/child-id");
            render(<App/>);

            await waitFor(() => expect(window.location.pathname).toBe("/dependents"));
            expect(screen.getByRole("alert").textContent).toMatch(/profile could not be opened/i);
        }
    );

    test("opens emergency-only client access from current grants", () => {
        tables["/users"][caretaker.id] = caretaker;
        __setAuthUser({uid: caretaker.id});
        window.history.replaceState({}, "", "/clients/child-id?view=emergency");
        render(<App/>);

        expect(screen.getByRole("button", {name: "Emergency Information"})).toBeDefined();
        expect(screen.getByText("+1 (555) 010-1000")).toBeDefined();
        fireEvent.click(screen.getByRole("button", {name: "Basic Information"}));
        expect(screen.getAllByText(/do not have access/i).length).toBeGreaterThan(0);
        expect(screen.queryByText("Fictional address")).toBeNull();
    });

    test("updates client sections when current grants change", () => {
        tables["/users"][caretaker.id] = {...caretaker,
            clients: [{id: dependent.id, permissions: ["basic"]}],
        };
        __setAuthUser({uid: caretaker.id});
        window.history.replaceState({}, "", "/clients/child-id");
        const {rerender} = render(<App/>);
        expect(screen.getByRole("button", {name: "Basic Information"})).toBeDefined();

        tables["/users"][caretaker.id] = {...caretaker,
            clients: [{id: dependent.id, permissions: []}],
        };
        rerender(<App/>);

        expect(screen.queryByRole("button", {name: "Basic Information"})).toBeNull();
        expect(screen.getByRole("status").textContent).toMatch(/no profile information/i);
    });

    test("rejects a revoked client link", async () => {
        tables["/users"][caretaker.id] = {...caretaker, clients: []};
        __setAuthUser({uid: caretaker.id});
        window.history.replaceState({}, "", "/clients/child-id");
        render(<App/>);

        await waitFor(() => expect(window.location.pathname).toBe("/clients"));
        expect(screen.getByRole("alert").textContent).toMatch(/profile could not be opened/i);
    });

    test("accepts keyed owner links for durable profile access", () => {
        tables["/users"][owner.id] = {...owner, dependents: {3: dependent.id}};
        window.history.replaceState({}, "", "/dependents/child-id");
        render(<App/>);

        expect(screen.getByRole("button", {name: "Emergency Information"})).toBeDefined();
    });

    test("shows the signed-in owner's child on Home", () => {
        render(<App/>);

        expect(screen.getByText("Sam Demo")).toBeDefined();
        expect(screen.getByRole("link", {name: "My Dependents"}).getAttribute("href"))
            .toBe("/dependents");
    });
});

import React from "react";
import {afterEach, beforeEach, describe, expect, test, vi} from "vitest";
import {act, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {toast} from "react-toastify";
import App from "./App";
import {addNewUser, updateUser} from "./services/firebase/accounts";
import {deAuthenticateUser} from "./services/firebase/auth";
import {useAuthState} from "./hooks/useAuthState";
import {useDbData} from "./hooks/useDbData";
import {caretaker, dependent, owner} from "./test/fixtures";

// Mock the cloud boundary so this smoke test never initializes Firebase.
vi.mock("./services/firebase/auth", async () => (await import("./test/firebaseMock")).firebaseMock);
vi.mock("./services/firebase/accounts", async () => (await import("./test/firebaseMock")).firebaseMock);
vi.mock("./services/firebase/dependents", async () => (await import("./test/firebaseMock")).firebaseMock);
vi.mock("./services/firebase/sharing", async () => (await import("./test/firebaseMock")).firebaseMock);
vi.mock("./services/firebase/storage", async () => (await import("./test/firebaseMock")).firebaseMock);
vi.mock("./hooks/useAuthState", async () => (await import("./test/firebaseMock")).firebaseMock);
vi.mock("./hooks/useDbData", async () => (await import("./test/firebaseMock")).firebaseMock);

let tables;

beforeEach(() => {
    vi.clearAllMocks();
    tables = {
        "/users": {[owner.id]: owner},
        "/dependents": {[dependent.id]: dependent},
        "/emailToID": {},
    };
    window.history.replaceState({}, "", "/home");
    useAuthState.mockReturnValue({uid: owner.id, email: owner.email});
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
        expect(useAuthState).toHaveBeenCalledTimes(1);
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
        "/view-dependent", "/view-information", "/create-dependents-profile",
        "/edit-dependents-profile",
    ])("redirects a signed-out visitor away from %s", async (path) => {
        useAuthState.mockReturnValue(null);
        window.history.replaceState({}, "", path);
        render(<App/>);

        expect(await screen.findByRole("button", {name: "Sign In", exact: true})).toBeDefined();
        expect(window.location.pathname).toBe("/");
        expect(screen.queryByText("Sam Demo")).toBeNull();
        expect(addNewUser).not.toHaveBeenCalled();
        expect(deAuthenticateUser).not.toHaveBeenCalled();
    });

    test("waits for authentication before mounting protected content", () => {
        useAuthState.mockReturnValue(undefined);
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

    test("returns a missing account record to sign-in without deleting the auth account", async () => {
        tables["/users"] = {};
        addNewUser.mockResolvedValue(false);
        render(<App/>);

        expect(await screen.findByText(/couldn't finish setting up your account/i)).toBeDefined();
        expect(window.location.pathname).toBe("/");
        expect(deAuthenticateUser).not.toHaveBeenCalled();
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

    test.each([
        ["/view-dependent", "/dependents"],
        ["/edit-dependents-profile", "/dependents"],
        ["/view-information", "/clients"],
    ])("returns a direct %s link to %s when its state is missing", async (path, fallback) => {
        window.history.replaceState({}, "", path);
        render(<App/>);

        await waitFor(() => expect(window.location.pathname).toBe(fallback));
        expect(screen.queryByText(/Oops! Something went wrong/)).toBeNull();
    });

    test("opens a legacy caretaker link with missing current permissions as no access", () => {
        useAuthState.mockReturnValue({uid: caretaker.id});
        tables["/users"][caretaker.id] = {...caretaker, clients: [{id: dependent.id}]};
        window.history.replaceState({usr: {client: dependent, showEmergency: false}}, "", "/view-information");
        render(<App/>);

        expect(screen.getByRole("status").textContent).toMatch(/no profile information/i);
        expect(window.location.pathname).toBe("/clients/child-id");
        expect(screen.queryByRole("button", {name: "Basic Information"})).toBeNull();
    });

    test("explains a malformed caretaker snapshot after returning to the list", async () => {
        window.history.replaceState({usr: {client: dependent, permissions: "basic"}}, "", "/view-information");
        render(<App/>);

        await waitFor(() => expect(window.location.pathname).toBe("/clients"));
        expect(screen.getByRole("alert").textContent).toMatch(/profile could not be opened/i);
    });

    test("keeps a valid dependent navigation state working", () => {
        window.history.replaceState({usr: dependent}, "", "/view-dependent");
        render(<App/>);

        expect(screen.getByRole("button", {name: "Emergency Information"})).toBeDefined();
        expect(window.location.pathname).toBe("/dependents/child-id");
    });

    test("rejects malformed dependent state before the detail page can crash", async () => {
        window.history.replaceState({usr: {id: "child-id", basic: {}}}, "", "/view-dependent");
        render(<App/>);

        await waitFor(() => expect(window.location.pathname).toBe("/dependents"));
        expect(screen.getByRole("alert").textContent).toMatch(/profile could not be opened/i);
        expect(screen.queryByText(/Oops! Something went wrong/)).toBeNull();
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

    test("waits for a durable profile record rather than using a supplied snapshot", () => {
        tables["/dependents"] = undefined;
        window.history.replaceState({usr: dependent}, "", "/dependents/child-id");
        render(<App/>);

        expect(screen.getByRole("status").textContent).toMatch(/care information/i);
        expect(screen.queryByRole("button", {name: "Emergency Information"})).toBeNull();
    });

    test("shows a durable profile read error without exposing its snapshot", () => {
        useDbData.mockImplementation((path) => [tables[path],
            path === "/dependents" ? new Error("Offline") : null,
        ]);
        window.history.replaceState({usr: dependent}, "", "/dependents/child-id");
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
            window.history.replaceState({usr: dependent}, "", "/dependents/child-id");
            render(<App/>);

            await waitFor(() => expect(window.location.pathname).toBe("/dependents"));
            expect(screen.getByRole("alert").textContent).toMatch(/profile could not be opened/i);
        }
    );

    test("opens emergency-only client access from current grants, not router state", () => {
        tables["/users"][caretaker.id] = caretaker;
        useAuthState.mockReturnValue({uid: caretaker.id});
        window.history.replaceState({usr: {client: dependent, permissions: ["basic"]}}, "",
            "/clients/child-id?view=emergency");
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
        useAuthState.mockReturnValue({uid: caretaker.id});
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

    test("rejects a revoked client link even when navigation supplies full permissions", async () => {
        tables["/users"][caretaker.id] = {...caretaker, clients: []};
        useAuthState.mockReturnValue({uid: caretaker.id});
        window.history.replaceState({usr: {client: dependent, permissions: ["basic"]}}, "",
            "/clients/child-id");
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

import React from "react";
import {beforeEach, describe, expect, test, vi} from "vitest";
import {act, fireEvent, render, screen} from "@testing-library/react";
import {toast} from "react-toastify";
import App from "./App";
import {addNewClient} from "./services/firebase/sharing";
import {updateDependent} from "./services/firebase/dependents";
import {updateUser} from "./services/firebase/accounts";
import {useAuthState} from "./hooks/useAuthState";
import {useDbData} from "./hooks/useDbData";
import {dependent, owner} from "./test/fixtures";

vi.mock("./services/firebase/auth", async () => (await import("./test/firebaseMock")).firebaseMock);
vi.mock("./services/firebase/accounts", async () => (await import("./test/firebaseMock")).firebaseMock);
vi.mock("./services/firebase/dependents", async () => (await import("./test/firebaseMock")).firebaseMock);
vi.mock("./services/firebase/sharing", async () => (await import("./test/firebaseMock")).firebaseMock);
vi.mock("./services/firebase/storage", async () => (await import("./test/firebaseMock")).firebaseMock);
vi.mock("./hooks/useAuthState", async () => (await import("./test/firebaseMock")).firebaseMock);
vi.mock("./hooks/useDbData", async () => (await import("./test/firebaseMock")).firebaseMock);

const deferred = () => {
    let resolve;
    const promise = new Promise((done) => { resolve = done; });
    return {promise, resolve};
};

const visit = async (path) => {
    await act(async () => {
        window.history.pushState({}, "", path);
        window.dispatchEvent(new PopStateEvent("popstate"));
    });
};

beforeEach(() => {
    vi.clearAllMocks();
    const records = {
        "/users": {[owner.id]: owner},
        "/dependents": {[dependent.id]: dependent},
        "/emailToID": {},
    };
    useAuthState.mockReturnValue({uid: owner.id, email: owner.email});
    useDbData.mockImplementation((path) => [records[path], null]);
});

describe("leaving a pending form", () => {
    test("a dependent save finishing later does not pull the user away from My Clients", async () => {
        const pending = deferred();
        updateDependent.mockReturnValue(pending.promise);
        window.history.replaceState({}, "", "/dependents/child-id/edit");
        render(<App/>);
        for (let step = 0; step < 6; step++) {
            await act(async () => fireEvent.click(screen.getByRole("button", {name: "Next", exact: true})));
        }
        await act(async () => fireEvent.click(screen.getByRole("button", {name: "Submit", exact: true})));
        fireEvent.click(screen.getByRole("link", {name: "My Clients"}));
        expect(window.location.pathname).toBe("/clients");

        await act(async () => pending.resolve(true));
        expect(window.location.pathname).toBe("/clients");
        act(() => toast.dismiss());
    });

    test("a profile save finishing later does not leave the chosen password reset page", async () => {
        const pending = deferred();
        updateUser.mockReturnValue(pending.promise);
        window.history.replaceState({}, "", "/profile-settings");
        render(<App/>);
        await act(async () => fireEvent.click(screen.getByRole("button", {name: "Save", exact: true})));
        await visit("/reset-password");

        await act(async () => pending.resolve(true));
        expect(window.location.pathname).toBe("/reset-password");
        expect(screen.getByText("Password Recovery")).toBeDefined();
        act(() => toast.dismiss());
    });
});

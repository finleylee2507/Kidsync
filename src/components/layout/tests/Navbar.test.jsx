import React from "react";
import {describe, expect, test, vi} from "vitest";
import {act, fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import {toast} from "react-toastify";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import Navbar from "../Navbar";
import {owner} from "../../../tests/fixtures";
import {SessionContext} from "../../../context/SessionProvider";
import {firebaseMock} from "../../../tests/firebaseMock";

vi.mock("../../../services/firebase/auth", async () => (await import("../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/accounts", async () => (await import("../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/dependents", async () => (await import("../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/sharing", async () => (await import("../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/notifications", async () => (await import("../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/storage", async () => (await import("../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../hooks/useDbData", async () => (await import("../../../tests/firebaseMock")).firebaseMock);

// The auth provider name differs from the saved profile on purpose.
const authUser = {
    uid: owner.id,
    displayName: "Google Account Name",
    email: "google@example.test",
    photoURL: null,
};

const renderNavbar = (path = "/home") => {
    firebaseMock.useDbData.mockReturnValue([null, null]);

    return render(
        <MemoryRouter initialEntries={[path]}>
            <SessionContext.Provider value={{user: authUser, allUsers: {[owner.id]: owner}, profile: owner,
                usersError: null}}>
                <Navbar/>
            </SessionContext.Provider>
            <Routes>
                <Route path="/home" element={<h1>Home page</h1>}/>
                <Route path="/dependents" element={<h1>Dependents page</h1>}/>
                <Route path="*" element={<h1>Profile page</h1>}/>
            </Routes>
        </MemoryRouter>
    );
};

const openDrawer = async () => {
    fireEvent.click(screen.getByRole("button", {name: "Open navigation"}));

    return screen.findByRole("dialog");
};

describe("navigation bar", () => {
    test("blocks repeat signout and allows retry after a readable failure", async () => {
        let reject;
        const onSignOut = firebaseMock.signOut.mockReset().mockImplementationOnce(() => new Promise((resolve, fail) => {
            reject = fail;
        })).mockResolvedValue(undefined);
        const error = vi.spyOn(toast, "error");

        try {
            renderNavbar("/home");
            const drawer = await openDrawer();
            const button = within(drawer).getByRole("button", {name: "Sign out"});
            act(() => fireEvent.click(button));
            expect(button.disabled).toBe(true);
            act(() => fireEvent.click(button));
            expect(onSignOut).toHaveBeenCalledTimes(1);

            await act(async () => reject(new Error("Offline")));
            expect(error).toHaveBeenCalledWith(expect.stringMatching(/try again/i));
            expect(button.disabled).toBe(false);

            await act(async () => fireEvent.click(button));
            expect(onSignOut).toHaveBeenCalledTimes(2);
            // Promise resolution alone is not evidence that auth state changed.
            expect(screen.getByRole("heading", {name: "Home page", hidden: true})).toBeDefined();
        } finally {
            error.mockRestore();
        }
    });

    test.each([
        ["/dependents/child-id", "My Children"],
        ["/dependents/child-id/edit", "My Children"],
        ["/clients/child-id?view=emergency", "Shared with Me"],
    ])("marks the parent navigation link active for %s", (path, label) => {
        renderNavbar(path);

        expect(screen.getByRole("link", {name: label}).getAttribute("aria-current")).toBe("page");
        expect(screen.getByRole("link", {name: "Home"}).getAttribute("aria-current")).toBeNull();
    });

    test("links the logo to Home", () => {
        renderNavbar();

        expect(screen.getByRole("link", {name: "Kidsync"}).getAttribute("href")).toBe("/home");
    });

    test("names the menu button and its close control", async () => {
        renderNavbar();
        const drawer = await openDrawer();

        expect(within(drawer).getByRole("button", {name: "Close navigation"})).toBeDefined();
    });

    test("shows the saved profile in the mobile drawer", async () => {
        renderNavbar();
        const drawer = await openDrawer();

        expect(within(drawer).getByText(owner.displayName)).toBeDefined();
        expect(within(drawer).getByText(owner.email)).toBeDefined();
        expect(within(drawer).queryByText(authUser.displayName)).toBeNull();
    });

    test("closes the drawer after a link is chosen", async () => {
        renderNavbar();
        const drawer = await openDrawer();

        fireEvent.click(within(drawer).getByRole("link", {name: "My Children"}));

        await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
        expect(screen.getByRole("heading", {name: "Dependents page"})).toBeDefined();
    });
});

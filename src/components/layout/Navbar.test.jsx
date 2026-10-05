import React from "react";
import {describe, expect, test, vi} from "vitest";
import {fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import {Navbar} from "./Navbar";
import {owner} from "../../test/fixtures";

vi.mock("../../services/firebase/auth", async () => (await import("../../test/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/accounts", async () => (await import("../../test/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/dependents", async () => (await import("../../test/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/sharing", async () => (await import("../../test/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/storage", async () => (await import("../../test/firebaseMock")).firebaseMock);
vi.mock("../../hooks/useAuthState", async () => (await import("../../test/firebaseMock")).firebaseMock);
vi.mock("../../hooks/useDbData", async () => (await import("../../test/firebaseMock")).firebaseMock);

// The auth provider name differs from the saved profile on purpose.
const authUser = {
    uid: owner.id,
    displayName: "Google Account Name",
    email: "google@example.test",
    photoURL: null,
};

// The navbar stays mounted across routes so the drawer must close itself.
const renderNavbar = (path = "/home") => {
    render(
        <MemoryRouter initialEntries={[path]}>
            <Navbar profile={owner} onSignOut={vi.fn()}/>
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
    test.each([
        ["/dependents/child-id", "My Dependents"],
        ["/dependents/child-id/edit", "My Dependents"],
        ["/clients/child-id?view=emergency", "My Clients"],
    ])("marks the parent navigation link active for %s", (path, label) => {
        renderNavbar(path);

        expect(screen.getByRole("link", {name: label}).getAttribute("aria-current")).toBe("page");
        expect(screen.getByRole("link", {name: "Home"}).getAttribute("aria-current")).toBeNull();
    });

    test("names the logo", () => {
        renderNavbar();

        expect(screen.getByRole("img", {name: "Kidsync"})).toBeDefined();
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

        fireEvent.click(within(drawer).getByRole("link", {name: "My Dependents"}));

        await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
        expect(screen.getByRole("heading", {name: "Dependents page"})).toBeDefined();
    });
});

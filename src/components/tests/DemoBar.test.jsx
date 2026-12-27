import React from "react";
import {beforeEach, expect, test, vi} from "vitest";
import {act, fireEvent, render, screen} from "@testing-library/react";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import DemoBar from "../DemoBar";
import {startDemo} from "../../helpers/demo";
import {firebaseMock} from "../../tests/firebaseMock";
import {owner} from "../../tests/fixtures";
import {SessionFixture} from "../../tests/SessionFixture";

vi.mock("../../services/firebase/auth", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/accounts", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/dependents", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/notifications", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/sharing", async () => (await import("../../tests/firebaseMock")).firebaseMock);

const renderAs = (profile) => render(
    <SessionFixture user={{uid: profile.id}} allUsers={{[profile.id]: profile}}>
        <MemoryRouter initialEntries={["/dependents"]}>
            <DemoBar/>
            <Routes>
                <Route path="/dependents" element={<h1>My Children</h1>}/>
                <Route path="/clients" element={<h1>Shared with Me</h1>}/>
            </Routes>
        </MemoryRouter>
    </SessionFixture>
);

beforeEach(async () => {
    vi.clearAllMocks();
    firebaseMock.createUserAccountWithEmail.mockResolvedValue([true, null]);
    firebaseMock.signInWithEmail.mockResolvedValue([true, null]);
    firebaseMock.addNewUser.mockResolvedValue(true);
    firebaseMock.addNewDependent.mockResolvedValue(true);
    firebaseMock.saveAccess.mockResolvedValue(true);
    expect(await startDemo("parent")).toBe(true);
});

test("switching from Maya signs in as her family's Sam and opens Shared with Me", async () => {
    const [[samEmail, samPassword], [mayaEmail]] = firebaseMock.createUserAccountWithEmail.mock.calls;
    renderAs({...owner, displayName: "Maya Torres", email: mayaEmail});
    expect(screen.getByText("You're exploring as Maya, a parent.")).toBeDefined();

    await act(async () => fireEvent.click(screen.getByRole("button", {name: "Switch to caretaker"})));

    expect(firebaseMock.signInWithEmail).toHaveBeenCalledWith(samEmail, samPassword);
    expect(screen.getByRole("heading", {name: "Shared with Me"})).toBeDefined();
});

test("people with their own account never see the bar", () => {
    renderAs(owner);

    expect(screen.queryByText(/exploring as/i)).toBeNull();
});

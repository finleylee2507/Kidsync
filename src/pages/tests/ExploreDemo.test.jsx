import React, {useEffect, useState} from "react";
import {beforeEach, expect, test, vi} from "vitest";
import {act, fireEvent, render, screen} from "@testing-library/react";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import SignInPage from "../SignInPage";
import {startDemo} from "../../helpers/demo";
import {addNewUser} from "../../services/firebase/accounts";
import {subscribeToAuth} from "../../services/firebase/auth";
import {__resetAuthUser, __setAuthUser} from "../../tests/firebaseMock";
import {SessionFixture} from "../../tests/SessionFixture";

vi.mock("../../services/firebase/auth", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/accounts", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../helpers/demo", () => ({startDemo: vi.fn()}));

const Session = ({children}) => {
    const [user, setUser] = useState();
    useEffect(() => subscribeToAuth(setUser), []);

    return <SessionFixture user={user} allUsers={{}}>{children}</SessionFixture>;
};

const renderSignIn = () => render(
    <Session>
        <MemoryRouter>
            <Routes>
                <Route path="/" element={<SignInPage/>}/>
                <Route path="/clients" element={<h1>Shared with Me</h1>}/>
            </Routes>
        </MemoryRouter>
    </Session>
);

const clickExploreAsCaretaker = () => fireEvent.click(screen.getByRole("button", {name: "Explore as a caretaker"}));

beforeEach(() => {
    vi.clearAllMocks();
    __resetAuthUser();
});

test("exploring as a caretaker opens Shared with Me, without the usual account setup", async () => {
    let finish;
    startDemo.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
    renderSignIn();
    clickExploreAsCaretaker();

    // The demo signs in before its profile is saved. A real sign-up would start account setup here.
    act(() => __setAuthUser({uid: "demo-user", email: "sam@example.test", providerData: []}));
    expect(addNewUser).not.toHaveBeenCalled();

    await act(async () => finish(true));
    expect(startDemo).toHaveBeenCalledWith("caretaker");
    expect(screen.getByRole("heading", {name: "Shared with Me"})).toBeDefined();
});

test("a failed start shows an error and can be tried again", async () => {
    startDemo.mockResolvedValue(false);
    renderSignIn();
    await act(async () => clickExploreAsCaretaker());

    expect(screen.getByRole("alert").textContent).toMatch(/couldn't open the sample family/i);
    expect(screen.getByRole("button", {name: "Explore as a caretaker"}).disabled).toBe(false);
});

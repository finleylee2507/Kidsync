import React, {StrictMode} from "react";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {act, render, screen} from "@testing-library/react";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import SignInPanel from "./SignInPanel";
import {NavigationFixture} from "../../../test/NavigationFixture";
const Landing = (props) => <NavigationFixture renderPage={(navigate) => <SignInPanel {...props}
    signUpHref="/sign-up-with-email" resetHref="/reset-password"
    onNavigate={(destination) => navigate(destination === "setup" ? "/create-profile" : "/home")}/>}/>;
import {addNewUser, updateUser} from "../../../services/firebase/accounts";
import {useAuthState} from "../../../hooks/useAuthState";

// Only the Firebase wrapper is faked. The auth hook is a spy so the test can
// prove a supplied session never opens a second auth subscription.
vi.mock("../../../services/firebase/auth", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/accounts", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/dependents", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/sharing", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/storage", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../hooks/useAuthState", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../hooks/useDbData", async () => (await import("../../../test/firebaseMock")).firebaseMock);

const PASSWORD_USER = {
    uid: "session-parent-uid",
    email: "session-parent@example.test",
    displayName: "Pat Demo",
    photoURL: null,
    providerData: [{providerId: "password"}],
};

const HOOK_USER = {
    uid: "hook-uid",
    email: "hook@example.test",
    displayName: "Hook Demo",
    photoURL: null,
    providerData: [{providerId: "password"}],
};

const completedRecord = (user) => ({
    id: user.uid,
    email: user.email,
    displayName: "Demo",
    profilePic: "N/A",
    isThirdParty: false,
    isProfileCompleted: true,
});

const openDeferreds = [];

const createDeferred = () => {
    let resolve;
    const promise = new Promise((res) => {
        resolve = res;
    });

    const deferred = {promise, resolve};
    openDeferreds.push(deferred);

    return deferred;
};

const flushAsync = async () => {
    await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
    });
};

const landingTree = (props) => (
    <StrictMode>
        <MemoryRouter initialEntries={["/"]}>
            <Routes>
                <Route path="/" element={<Landing {...props}/>}/>
                <Route path="/home" element={<p>Home page</p>}/>
                <Route path="/create-profile" element={<p>Create profile page</p>}/>
            </Routes>
        </MemoryRouter>
    </StrictMode>
);

const renderLanding = (props) => {
    const view = render(landingTree(props));

    return {
        ...view,
        rerenderLanding: (nextProps) => view.rerender(landingTree(nextProps)),
    };
};

describe("Landing with a supplied session user", () => {
    beforeEach(() => {
        useAuthState.mockReset();
        useAuthState.mockReturnValue(HOOK_USER);
        addNewUser.mockReset();
        updateUser.mockReset();
    });

    afterEach(async () => {
        while (openDeferreds.length > 0) {
            openDeferreds.pop().resolve(false);
        }

        await flushAsync();
    });

    it("navigates from the supplied user without subscribing to auth again", async () => {
        renderLanding({
            sessionUser: PASSWORD_USER,
            allUsers: {[PASSWORD_USER.uid]: completedRecord(PASSWORD_USER)},
        });

        expect(await screen.findByText("Home page")).toBeTruthy();
        expect(useAuthState).not.toHaveBeenCalled();
    });

    it("treats an explicit null session as signed out, even if the auth hook has a user", async () => {
        renderLanding({sessionUser: null, allUsers: {}});
        await flushAsync();

        expect(useAuthState).not.toHaveBeenCalled();
        expect(addNewUser).not.toHaveBeenCalled();
        expect(screen.getByRole("heading", {name: "Sign In"})).toBeTruthy();
    });

    it("treats an explicit undefined session as loading, then provisions once it arrives", async () => {
        addNewUser.mockResolvedValue(true);
        const {rerenderLanding} = renderLanding({sessionUser: undefined, allUsers: null});
        await flushAsync();

        expect(addNewUser).not.toHaveBeenCalled();

        rerenderLanding({sessionUser: PASSWORD_USER, allUsers: null});

        expect(await screen.findByText("Create profile page")).toBeTruthy();
        expect(addNewUser).toHaveBeenCalledTimes(1);
        expect(useAuthState).not.toHaveBeenCalled();
    });

    it("ignores a provision that finishes after the supplied session signs out", async () => {
        const deferred = createDeferred();
        addNewUser.mockReturnValue(deferred.promise);
        const {rerenderLanding} = renderLanding({sessionUser: PASSWORD_USER, allUsers: {}});
        await flushAsync();
        expect(addNewUser).toHaveBeenCalledTimes(1);

        rerenderLanding({sessionUser: null, allUsers: {}});

        await act(async () => {
            deferred.resolve(true);
        });
        await flushAsync();

        expect(screen.queryByText("Create profile page")).toBeNull();
        expect(screen.getByRole("heading", {name: "Sign In"})).toBeTruthy();
    });

});

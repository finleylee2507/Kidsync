import React, {StrictMode} from "react";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {act, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import SignInPanel from "./SignInPanel";
import {NavigationFixture} from "../../../test/NavigationFixture";
import {useAuthState} from "../../../hooks/useAuthState";
const Landing = (props) => {
    const sessionUser = useAuthState();
    return <NavigationFixture renderPage={(navigate) => <SignInPanel {...props} sessionUser={sessionUser}
        signUpHref="/sign-up-with-email" resetHref="/reset-password"
        onNavigate={(destination) => navigate(destination === "setup" ? "/create-profile" : "/home")}/>}/>;
};
import {__resetAuthUser, __setAuthUser} from "../../../hooks/useAuthState";
import {addNewUser, updateUser} from "../../../services/firebase/accounts";
import {deAuthenticateUser, signInWithEmail, signInWithGoogle} from "../../../services/firebase/auth";
import {fromEmailToDbString} from "../../account/model/emailLookup";

// Only the Firebase wrapper is faked. Mantine, Router, and the email hash are real.
vi.mock("../../../services/firebase/auth", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/accounts", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/dependents", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/sharing", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/storage", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../hooks/useAuthState", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../hooks/useDbData", async () => (await import("../../../test/firebaseMock")).firebaseMock);

const PASSWORD_USER = {
    uid: "parent-uid",
    email: "parent@example.test",
    displayName: "Pat Demo",
    photoURL: null,
    providerData: [{providerId: "password"}],
};

const GOOGLE_USER = {
    uid: "google-uid",
    email: "google@example.test",
    displayName: "Gale Demo",
    photoURL: "https://example.test/photo.png",
    providerData: [{providerId: "google.com"}],
};

const completedRecord = (user, overrides = {}) => ({
    id: user.uid,
    email: user.email,
    displayName: "Demo",
    profilePic: "N/A",
    isThirdParty: false,
    isProfileCompleted: true,
    ...overrides,
});

// Every deferred is settled after each test, even when an assertion fails
// first, so no account write stays in flight into the next test.
const openDeferreds = [];

const createDeferred = () => {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => {
        resolve = res;
        reject = rej;
    });

    const deferred = {promise, resolve, reject};
    openDeferreds.push(deferred);

    return deferred;
};

const settleOpenDeferreds = async () => {
    while (openDeferreds.length > 0) {
        openDeferreds.pop().resolve(false);
    }

    await new Promise((resolve) => setTimeout(resolve, 0));
};

const landingTree = (props, {strict = false} = {}) => {
    const tree = (
        <MemoryRouter initialEntries={["/"]}>
            <Routes>
                <Route path="/" element={<Landing {...props}/>}/>
                <Route path="/home" element={<p>Home page</p>}/>
                <Route path="/create-profile" element={<p>Create profile page</p>}/>
            </Routes>
        </MemoryRouter>
    );

    if (strict) {
        return <StrictMode>{tree}</StrictMode>;
    }

    return tree;
};

const renderLanding = (props = {}, options = {}) => {
    const view = render(landingTree(props, options));

    return {
        ...view,
        rerenderLanding: (nextProps) => view.rerender(landingTree(nextProps, options)),
    };
};

const setAuthUser = (user) => {
    act(() => {
        __setAuthUser(user);
    });
};

const flushAsync = async () => {
    await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
    });
};

const submitEmailForm = (email = "parent@example.test", password = "secret-pass") => {
    fireEvent.change(screen.getByLabelText(/Email/), {target: {value: email}});
    fireEvent.change(screen.getByLabelText(/Password/), {target: {value: password}});
    fireEvent.click(screen.getByRole("button", {name: "Sign In"}));
};

describe("Landing", () => {
    beforeEach(() => {
        __resetAuthUser();
        addNewUser.mockReset();
        updateUser.mockReset();
        deAuthenticateUser.mockReset();
        signInWithEmail.mockReset();
        signInWithGoogle.mockReset();
    });

    afterEach(async () => {
        await settleOpenDeferreds();
        __resetAuthUser();
    });

    describe("waiting for auth and user data", () => {
        it("does nothing while auth is still loading", async () => {
            renderLanding({allUsers: {}});
            await flushAsync();

            expect(addNewUser).not.toHaveBeenCalled();
            expect(screen.getByRole("heading", {name: "Sign In"})).toBeTruthy();
        });

        it("waits for allUsers, then reacts when the delayed data arrives", async () => {
            setAuthUser(PASSWORD_USER);
            const {rerenderLanding} = renderLanding({allUsers: undefined});
            await flushAsync();

            expect(addNewUser).not.toHaveBeenCalled();
            expect(screen.queryByText("Home page")).toBeNull();

            rerenderLanding({allUsers: {[PASSWORD_USER.uid]: completedRecord(PASSWORD_USER)}});

            expect(await screen.findByText("Home page")).toBeTruthy();
        });

        it("sends a user with an unfinished profile to create-profile", async () => {
            setAuthUser(PASSWORD_USER);
            renderLanding({
                allUsers: {[PASSWORD_USER.uid]: completedRecord(PASSWORD_USER, {isProfileCompleted: false})},
            });

            expect(await screen.findByText("Create profile page")).toBeTruthy();
            expect(addNewUser).not.toHaveBeenCalled();
        });

        it("shows a users read error and does not provision or navigate", async () => {
            setAuthUser(PASSWORD_USER);
            renderLanding({allUsers: undefined, dataError: new Error("permission denied")});
            await flushAsync();

            expect(screen.getByText(/couldn't load your account/i)).toBeTruthy();
            expect(addNewUser).not.toHaveBeenCalled();
            expect(screen.queryByText("Home page")).toBeNull();
        });
    });

    describe("profile provisioning", () => {
        it("adds a missing profile once and then goes to create-profile", async () => {
            addNewUser.mockResolvedValue(true);
            setAuthUser(PASSWORD_USER);
            renderLanding({allUsers: null});

            expect(await screen.findByText("Create profile page")).toBeTruthy();
            expect(addNewUser).toHaveBeenCalledTimes(1);

            const expectedHash = await fromEmailToDbString(PASSWORD_USER.email);
            expect(addNewUser).toHaveBeenCalledWith(
                {
                    displayName: "",
                    email: PASSWORD_USER.email,
                    providerPhotoURL: "",
                    phoneNumber: "",
                    id: PASSWORD_USER.uid,
                    isThirdParty: false,
                },
                expectedHash,
                PASSWORD_USER.uid
            );
        });

        it("starts only one provision per UID across StrictMode and data rerenders", async () => {
            const deferred = createDeferred();
            addNewUser.mockReturnValue(deferred.promise);
            setAuthUser(GOOGLE_USER);
            const {rerenderLanding} = renderLanding({allUsers: undefined}, {strict: true});

            rerenderLanding({allUsers: {}});
            await flushAsync();
            rerenderLanding({allUsers: {"someone-else": {}}});
            await flushAsync();
            rerenderLanding({allUsers: {"someone-else": {}, another: {}}});
            await flushAsync();

            expect(addNewUser).toHaveBeenCalledTimes(1);

            await act(async () => {
                deferred.resolve(true);
            });

            expect(await screen.findByText("Create profile page")).toBeTruthy();
            expect(addNewUser).toHaveBeenCalledTimes(1);
        });

        it("waits for the in-flight provision even if the new record shows up first", async () => {
            const deferred = createDeferred();
            addNewUser.mockReturnValue(deferred.promise);
            setAuthUser(PASSWORD_USER);
            const {rerenderLanding} = renderLanding({allUsers: {}});
            await flushAsync();

            // The users write lands before the emailToID write finishes.
            rerenderLanding({
                allUsers: {[PASSWORD_USER.uid]: completedRecord(PASSWORD_USER, {isProfileCompleted: false})},
            });
            await flushAsync();
            expect(screen.queryByText("Create profile page")).toBeNull();

            await act(async () => {
                deferred.resolve(false);
            });

            expect(await screen.findByText(/couldn't finish setting up your account/i)).toBeTruthy();
            expect(screen.queryByText("Create profile page")).toBeNull();
        });

        it("shows an error and keeps the auth account when addNewUser resolves false", async () => {
            addNewUser.mockResolvedValue(false);
            setAuthUser(PASSWORD_USER);
            renderLanding({allUsers: {}});

            expect(await screen.findByText(/couldn't finish setting up your account/i)).toBeTruthy();
            expect(deAuthenticateUser).not.toHaveBeenCalled();
            expect(screen.queryByText("Create profile page")).toBeNull();
        });

        it("shows an error and keeps the auth account when addNewUser rejects", async () => {
            addNewUser.mockRejectedValue(new Error("network down"));
            setAuthUser(PASSWORD_USER);
            renderLanding({allUsers: {}});

            expect(await screen.findByText(/couldn't finish setting up your account/i)).toBeTruthy();
            expect(deAuthenticateUser).not.toHaveBeenCalled();
            expect(screen.queryByText("Create profile page")).toBeNull();
        });

        it("does not retry a failed provision on every data update", async () => {
            addNewUser.mockResolvedValue(false);
            setAuthUser(PASSWORD_USER);
            const {rerenderLanding} = renderLanding({allUsers: {}});

            expect(await screen.findByText(/couldn't finish setting up your account/i)).toBeTruthy();

            rerenderLanding({allUsers: {other: {}}});
            await flushAsync();

            expect(addNewUser).toHaveBeenCalledTimes(1);
        });

        it("does not create a profile when the signed-in account has no email", async () => {
            setAuthUser({...GOOGLE_USER, email: null});
            renderLanding({allUsers: {}});

            expect(await screen.findByText(/no email address/i)).toBeTruthy();
            expect(addNewUser).not.toHaveBeenCalled();
            expect(screen.queryByText("Create profile page")).toBeNull();
        });

        it("ignores a provision that finishes after the user signed out", async () => {
            const deferred = createDeferred();
            addNewUser.mockReturnValue(deferred.promise);
            setAuthUser(PASSWORD_USER);
            renderLanding({allUsers: {}});
            await flushAsync();
            expect(addNewUser).toHaveBeenCalledTimes(1);

            setAuthUser(null);

            await act(async () => {
                deferred.resolve(true);
            });
            await flushAsync();

            expect(screen.queryByText("Create profile page")).toBeNull();
            expect(screen.getByRole("heading", {name: "Sign In"})).toBeTruthy();
        });
        it("hides a provision failure that finishes after the user signed out", async () => {
            const deferred = createDeferred();
            addNewUser.mockReturnValue(deferred.promise);
            setAuthUser(PASSWORD_USER);
            renderLanding({allUsers: {}});
            await flushAsync();

            setAuthUser(null);

            await act(async () => {
                deferred.resolve(false);
            });
            await flushAsync();

            expect(screen.queryByText(/couldn't finish setting up your account/i)).toBeNull();
        });

        it("reuses the in-flight provision after a real remount", async () => {
            const deferred = createDeferred();
            addNewUser.mockReturnValue(deferred.promise);
            setAuthUser(PASSWORD_USER);
            const first = renderLanding({allUsers: {}});
            await flushAsync();
            first.unmount();

            renderLanding({allUsers: {}});
            await flushAsync();
            expect(addNewUser).toHaveBeenCalledTimes(1);

            await act(async () => {
                deferred.resolve(true);
            });

            expect(await screen.findByText("Create profile page")).toBeTruthy();
            expect(addNewUser).toHaveBeenCalledTimes(1);
        });
    });

    describe("returning third-party user", () => {
        it("records the new provider once, then goes home", async () => {
            updateUser.mockResolvedValue(true);
            setAuthUser(GOOGLE_USER);
            renderLanding({allUsers: {[GOOGLE_USER.uid]: completedRecord(GOOGLE_USER)}}, {strict: true});

            expect(await screen.findByText("Home page")).toBeTruthy();
            expect(updateUser).toHaveBeenCalledTimes(1);
            expect(updateUser).toHaveBeenCalledWith(
                expect.objectContaining({
                    isThirdParty: true,
                    providerPhotoURL: GOOGLE_USER.photoURL,
                    profilePic: GOOGLE_USER.photoURL,
                }),
                GOOGLE_USER.uid
            );
        });

        // A toast fired right before navigating is dropped when the route's
        // ToastContainer unmounts, so the notice stays on this page.
        it("shows a notice and lets the user continue when updateUser resolves false", async () => {
            updateUser.mockResolvedValue(false);
            setAuthUser(GOOGLE_USER);
            renderLanding({allUsers: {[GOOGLE_USER.uid]: completedRecord(GOOGLE_USER)}});

            expect(await screen.findByText(/new sign-in provider/i)).toBeTruthy();
            expect(screen.queryByText("Home page")).toBeNull();
            expect(deAuthenticateUser).not.toHaveBeenCalled();

            fireEvent.click(screen.getByRole("button", {name: "Continue to Kidsync"}));

            expect(await screen.findByText("Home page")).toBeTruthy();
            expect(updateUser).toHaveBeenCalledTimes(1);
        });

        it("shows a notice and lets the user continue when updateUser rejects", async () => {
            updateUser.mockRejectedValue(new Error("network down"));
            setAuthUser(GOOGLE_USER);
            const {rerenderLanding} = renderLanding({allUsers: {[GOOGLE_USER.uid]: completedRecord(GOOGLE_USER)}});

            expect(await screen.findByText(/new sign-in provider/i)).toBeTruthy();

            // New data must not retry the write in a loop.
            rerenderLanding({allUsers: {[GOOGLE_USER.uid]: completedRecord(GOOGLE_USER, {displayName: "New"})}});
            await flushAsync();
            expect(updateUser).toHaveBeenCalledTimes(1);

            fireEvent.click(screen.getByRole("button", {name: "Continue to Kidsync"}));

            expect(await screen.findByText("Home page")).toBeTruthy();
        });

        it("ignores an update that finishes after the user signed out", async () => {
            const deferred = createDeferred();
            updateUser.mockReturnValue(deferred.promise);
            setAuthUser(GOOGLE_USER);
            renderLanding({allUsers: {[GOOGLE_USER.uid]: completedRecord(GOOGLE_USER)}});
            await flushAsync();

            setAuthUser(null);

            await act(async () => {
                deferred.resolve(true);
            });
            await flushAsync();

            expect(screen.queryByText("Home page")).toBeNull();
        });
    });

    describe("pending account write", () => {
        const SETUP_STATUS = /setting up your account/i;
        const PROVIDER_STATUS = /saving your sign-in details/i;

        const signInButtons = () => [
            screen.getByRole("button", {name: "Sign In"}),
            screen.getByRole("button", {name: "Sign in with Google"}),
        ];

        const expectButtonsDisabled = (isDisabled) => {
            signInButtons().forEach((button) => {
                expect(button.disabled).toBe(isDisabled);
            });
        };

        it("ignores form submission while profile provisioning is pending", async () => {
            const deferred = createDeferred();
            addNewUser.mockReturnValue(deferred.promise);
            setAuthUser(PASSWORD_USER);
            renderLanding({allUsers: {}});
            await flushAsync();

            fireEvent.change(screen.getByLabelText(/Email/), {
                target: {value: "other@example.test"},
            });
            fireEvent.change(screen.getByLabelText(/Password/), {
                target: {value: "another-password"},
            });
            fireEvent.submit(screen.getByRole("button", {name: "Sign In"}).closest("form"));
            await flushAsync();

            expect(signInWithEmail).not.toHaveBeenCalled();
            expect(addNewUser).toHaveBeenCalledTimes(1);
        });

        it("shows a status and locks sign-in while a profile is created, then releases on failure", async () => {
            const deferred = createDeferred();
            addNewUser.mockReturnValue(deferred.promise);
            setAuthUser(PASSWORD_USER);
            renderLanding({allUsers: {}});
            await flushAsync();

            expect(screen.getByRole("status").textContent).toMatch(SETUP_STATUS);
            expectButtonsDisabled(true);

            await act(async () => {
                deferred.resolve(false);
            });

            expect(await screen.findByText(/couldn't finish setting up your account/i)).toBeTruthy();
            expect(screen.queryByRole("status")).toBeNull();
            expectButtonsDisabled(false);
        });

        it("keeps the status until a successful profile write navigates", async () => {
            const deferred = createDeferred();
            addNewUser.mockReturnValue(deferred.promise);
            setAuthUser(PASSWORD_USER);
            renderLanding({allUsers: {}}, {strict: true});
            await flushAsync();

            expect(screen.getByRole("status").textContent).toMatch(SETUP_STATUS);
            expectButtonsDisabled(true);

            await act(async () => {
                deferred.resolve(true);
            });

            expect(await screen.findByText("Create profile page")).toBeTruthy();
            expect(addNewUser).toHaveBeenCalledTimes(1);
        });

        it("shows a status while the provider is saved, then releases on failure", async () => {
            const deferred = createDeferred();
            updateUser.mockReturnValue(deferred.promise);
            setAuthUser(GOOGLE_USER);
            renderLanding({allUsers: {[GOOGLE_USER.uid]: completedRecord(GOOGLE_USER)}});
            await flushAsync();

            expect(screen.getByRole("status").textContent).toMatch(PROVIDER_STATUS);
            expectButtonsDisabled(true);

            await act(async () => {
                deferred.resolve(false);
            });

            expect(await screen.findByText(/new sign-in provider/i)).toBeTruthy();
            expect(screen.queryByRole("status")).toBeNull();
            expectButtonsDisabled(false);
        });

        it("shows the status again after a real remount joins the same write", async () => {
            const deferred = createDeferred();
            addNewUser.mockReturnValue(deferred.promise);
            setAuthUser(PASSWORD_USER);
            const first = renderLanding({allUsers: {}});
            await flushAsync();
            first.unmount();

            renderLanding({allUsers: {}});
            await flushAsync();

            expect(screen.getByRole("status").textContent).toMatch(SETUP_STATUS);
            expectButtonsDisabled(true);

            await act(async () => {
                deferred.resolve(false);
            });

            await waitFor(() => {
                expectButtonsDisabled(false);
            });
            expect(addNewUser).toHaveBeenCalledTimes(1);
        });

        it("releases the lock right away when the user signs out mid-write", async () => {
            const deferred = createDeferred();
            addNewUser.mockReturnValue(deferred.promise);
            setAuthUser(PASSWORD_USER);
            renderLanding({allUsers: {}});
            await flushAsync();
            expectButtonsDisabled(true);

            setAuthUser(null);

            expect(screen.queryByRole("status")).toBeNull();
            expectButtonsDisabled(false);

            await act(async () => {
                deferred.resolve(true);
            });
            await flushAsync();

            expect(screen.queryByText("Create profile page")).toBeNull();
            expectButtonsDisabled(false);
        });
    });

    describe("users read error during a pending write", () => {
        it("does not navigate when a profile write finishes after a read error, then recovers", async () => {
            const deferred = createDeferred();
            addNewUser.mockReturnValue(deferred.promise);
            setAuthUser(PASSWORD_USER);
            const {rerenderLanding} = renderLanding({allUsers: {}});
            await flushAsync();

            rerenderLanding({allUsers: {}, dataError: new Error("permission denied")});

            await act(async () => {
                deferred.resolve(true);
            });
            await flushAsync();

            expect(screen.queryByText("Create profile page")).toBeNull();
            expect(screen.getByText(/couldn't load your account/i)).toBeTruthy();
            expect(screen.getByRole("button", {name: "Sign In"}).disabled).toBe(false);

            // Recovered data may still be missing the new record. Do not add it twice.
            rerenderLanding({allUsers: {}, dataError: null});

            expect(await screen.findByText("Create profile page")).toBeTruthy();
            expect(addNewUser).toHaveBeenCalledTimes(1);
        });

        it("does not navigate when a provider write finishes after a read error, then recovers", async () => {
            const deferred = createDeferred();
            updateUser.mockReturnValue(deferred.promise);
            setAuthUser(GOOGLE_USER);
            const record = completedRecord(GOOGLE_USER);
            const {rerenderLanding} = renderLanding({allUsers: {[GOOGLE_USER.uid]: record}});
            await flushAsync();

            rerenderLanding({allUsers: {[GOOGLE_USER.uid]: record}, dataError: new Error("permission denied")});

            await act(async () => {
                deferred.resolve(true);
            });
            await flushAsync();

            expect(screen.queryByText("Home page")).toBeNull();

            // Stale recovered data still says isThirdParty: false. Do not write again.
            rerenderLanding({allUsers: {[GOOGLE_USER.uid]: {...record}}, dataError: null});

            expect(await screen.findByText("Home page")).toBeTruthy();
            expect(updateUser).toHaveBeenCalledTimes(1);
        });
    });

    describe("email sign-in", () => {
        it("does not call sign-in for an empty email", async () => {
            renderLanding({allUsers: {}});

            submitEmailForm("", "secret-pass");
            await flushAsync();

            expect(signInWithEmail).not.toHaveBeenCalled();
        });

        it("shows the wrong-password message", async () => {
            signInWithEmail.mockResolvedValue([false, {code: "auth/wrong-password"}]);
            setAuthUser(null);
            renderLanding({allUsers: {}});

            submitEmailForm();

            expect(await screen.findByText("Wrong password.")).toBeTruthy();
        });

        it("shows useful text for an unknown error code", async () => {
            signInWithEmail.mockResolvedValue([false, {code: "auth/something-new"}]);
            setAuthUser(null);
            renderLanding({allUsers: {}});

            submitEmailForm();

            expect(await screen.findByText(/couldn't sign you in/i)).toBeTruthy();
        });

        it("shows useful text when the sign-in call rejects", async () => {
            signInWithEmail.mockRejectedValue(new Error("boom"));
            setAuthUser(null);
            renderLanding({allUsers: {}});

            submitEmailForm();

            expect(await screen.findByText(/couldn't sign you in/i)).toBeTruthy();
        });

        it("blocks duplicate submits while pending, then releases", async () => {
            const deferred = createDeferred();
            signInWithEmail.mockReturnValue(deferred.promise);
            setAuthUser(null);
            renderLanding({allUsers: {}});

            submitEmailForm();
            fireEvent.submit(screen.getByRole("button", {name: "Sign In"}).closest("form"));
            await flushAsync();

            expect(signInWithEmail).toHaveBeenCalledTimes(1);
            expect(screen.getByRole("button", {name: "Sign In"}).disabled).toBe(true);

            await act(async () => {
                deferred.resolve([false, {code: "auth/wrong-password"}]);
            });

            await waitFor(() => {
                expect(screen.getByRole("button", {name: "Sign In"}).disabled).toBe(false);
            });
        });

        it("navigates from the observed auth state, not the stale handler user", async () => {
            signInWithEmail.mockResolvedValue([true, null]);
            setAuthUser(null);
            renderLanding({allUsers: {[PASSWORD_USER.uid]: completedRecord(PASSWORD_USER)}});

            submitEmailForm();
            await flushAsync();

            // Sign-in resolved, but Firebase has not reported the user yet.
            expect(screen.queryByText("Home page")).toBeNull();
            expect(addNewUser).not.toHaveBeenCalled();

            setAuthUser(PASSWORD_USER);

            expect(await screen.findByText("Home page")).toBeTruthy();
        });
    });

    describe("Google sign-in", () => {
        it("is a real accessible button", () => {
            renderLanding({allUsers: {}});

            const button = screen.getByRole("button", {name: "Sign in with Google"});
            expect(button.tagName).toBe("BUTTON");
            expect(button.getAttribute("type")).toBe("button");
        });

        it("blocks duplicate clicks while the popup is open", async () => {
            const deferred = createDeferred();
            signInWithGoogle.mockReturnValue(deferred.promise);
            setAuthUser(null);
            renderLanding({allUsers: {}});

            const button = screen.getByRole("button", {name: "Sign in with Google"});
            fireEvent.click(button);
            fireEvent.click(button);
            await flushAsync();

            expect(signInWithGoogle).toHaveBeenCalledTimes(1);
            expect(button.disabled).toBe(true);

            await act(async () => {
                deferred.resolve();
            });

            await waitFor(() => {
                expect(button.disabled).toBe(false);
            });
        });

        it("quietly releases when the user closes the popup", async () => {
            signInWithGoogle.mockRejectedValue({code: "auth/popup-closed-by-user"});
            setAuthUser(null);
            renderLanding({allUsers: {}});

            const button = screen.getByRole("button", {name: "Sign in with Google"});
            fireEvent.click(button);
            await flushAsync();

            expect(screen.queryByRole("alert")).toBeNull();
            expect(button.disabled).toBe(false);
        });

        it("shows useful text when the popup fails for another reason", async () => {
            signInWithGoogle.mockRejectedValue(new Error("boom"));
            setAuthUser(null);
            renderLanding({allUsers: {}});

            fireEvent.click(screen.getByRole("button", {name: "Sign in with Google"}));

            expect(await screen.findByText(/couldn't sign you in with Google/i)).toBeTruthy();
        });

        it("does not provision from the click handler before auth state is observed", async () => {
            signInWithGoogle.mockResolvedValue();
            addNewUser.mockResolvedValue(true);
            setAuthUser(null);
            renderLanding({allUsers: {}});

            fireEvent.click(screen.getByRole("button", {name: "Sign in with Google"}));
            await flushAsync();
            expect(addNewUser).not.toHaveBeenCalled();

            setAuthUser(GOOGLE_USER);

            expect(await screen.findByText("Create profile page")).toBeTruthy();
            expect(addNewUser).toHaveBeenCalledTimes(1);
        });
    });

    it("does not dump the current user to the console", async () => {
        const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
        setAuthUser(PASSWORD_USER);
        renderLanding({allUsers: {[PASSWORD_USER.uid]: completedRecord(PASSWORD_USER)}});
        await screen.findByText("Home page");

        const loggedUser = logSpy.mock.calls.some((call) => call.includes(PASSWORD_USER));
        logSpy.mockRestore();

        expect(loggedUser).toBe(false);
    });
});

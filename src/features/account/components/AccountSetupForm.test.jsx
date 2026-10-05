import React from "react";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {act, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {Link, MemoryRouter, Route, Routes} from "react-router-dom";
import {toast, ToastContainer} from "react-toastify";
import AccountSetupForm from "./AccountSetupForm";
import {NavigationFixture} from "../../../test/NavigationFixture";
const UserDetails = (props) => <NavigationFixture renderPage={(navigate) =>
    <AccountSetupForm {...props} onSaved={() => navigate("/home")}/>}/>;
import {updateUser} from "../../../services/firebase/accounts";
import {uploadFile} from "../../../services/firebase/storage";

vi.mock("../../../services/firebase/auth", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/accounts", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/dependents", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/sharing", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/storage", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../hooks/useAuthState", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../hooks/useDbData", async () => (await import("../../../test/firebaseMock")).firebaseMock);

const SUCCESS_TOAST = /Successfully created profile/i;
const ERROR_TOAST = /Something went wrong/i;
const HOME_PAGE = "Home page";

const user = {
    uid: "user-1",
    email: "parent@example.com",
    displayName: "Pat Parent",
    photoURL: "https://example.com/provider.png",
};

const allUsers = {
    "user-1": {isThirdParty: true},
};

const createDeferred = () => {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => {
        resolve = res;
        reject = rej;
    });

    return {promise, resolve, reject};
};

// ToastContainer registers itself on a timer after mount; in the app it is mounted long before a click.
const waitForToastContainer = async () => {
    await act(async () => {
        await new Promise((resolve) => {
            setTimeout(resolve, 0);
        });
    });
};

const pageTree = (sessionUser, records) => (
    <MemoryRouter initialEntries={["/user-details"]}>
        <ToastContainer/>
        <Link to="/elsewhere">Leave setup</Link>
        <Routes>
            <Route
                path="/user-details"
                element={<UserDetails user={sessionUser} allUsers={records}/>}
            />
            <Route path="/home" element={<div>{HOME_PAGE}</div>}/>
            <Route path="/elsewhere" element={<h1>Chosen page</h1>}/>
        </Routes>
    </MemoryRouter>
);

const renderPage = async ({sessionUser = user, records = allUsers} = {}) => {
    const view = render(pageTree(sessionUser, records));

    await waitForToastContainer();

    return {
        rerenderPage: (nextRecords) => view.rerender(pageTree(sessionUser, nextRecords)),
    };
};

const providerUser = (displayName) => ({...user, displayName});

const fillPhoneNumber = () => {
    fireEvent.change(screen.getByLabelText(/Phone Number/), {
        target: {value: "+1 (555) 123-4567"},
    });
};

const clickCreate = () => {
    fireEvent.click(screen.getByRole("button", {name: "Create Account"}));
};

describe("UserDetails", () => {
    beforeEach(() => {
        updateUser.mockReset();
        uploadFile.mockReset();
    });

    afterEach(() => {
        act(() => {
            toast.dismiss();
        });
    });

    it("does not navigate after the user leaves a pending setup save", async () => {
        const pending = createDeferred();
        updateUser.mockReturnValue(pending.promise);
        await renderPage();
        fillPhoneNumber();
        clickCreate();
        await waitFor(() => expect(updateUser).toHaveBeenCalledTimes(1));
        fireEvent.click(screen.getByRole("link", {name: "Leave setup"}));

        await act(async () => pending.resolve(true));
        expect(screen.getByRole("heading", {name: "Chosen page"})).toBeDefined();
        expect(screen.queryByText(HOME_PAGE)).toBeNull();
    });

    it("saves the profile and navigates home only when updateUser resolves true", async () => {
        updateUser.mockResolvedValue(true);
        await renderPage();

        fillPhoneNumber();
        clickCreate();

        expect(await screen.findByText(HOME_PAGE)).toBeTruthy();
        expect(await screen.findByText(SUCCESS_TOAST)).toBeTruthy();
        expect(updateUser).toHaveBeenCalledTimes(1);
        expect(updateUser).toHaveBeenCalledWith(
            {
                displayName: "Pat Parent",
                email: "parent@example.com",
                phoneNumber: "15551234567",
                displayedPhoneNumber: "+1 (555) 123-4567",
                isProfileCompleted: true,
                profilePic: "https://example.com/provider.png",
            },
            "user-1"
        );
        expect(uploadFile).not.toHaveBeenCalled();
    });

    it("stays on the form and shows an error when updateUser resolves false", async () => {
        updateUser.mockResolvedValue(false);
        await renderPage();

        fillPhoneNumber();
        clickCreate();

        expect(await screen.findByText(ERROR_TOAST)).toBeTruthy();
        expect(screen.queryByText(HOME_PAGE)).toBeNull();
        expect(screen.queryByText(SUCCESS_TOAST)).toBeNull();
        expect(screen.getByRole("button", {name: "Create Account"}).disabled).toBe(false);
    });

    it("treats a rejected updateUser as a failure", async () => {
        updateUser.mockRejectedValue(new Error("permission denied"));
        await renderPage();

        fillPhoneNumber();
        clickCreate();

        expect(await screen.findByText(ERROR_TOAST)).toBeTruthy();
        expect(screen.queryByText(HOME_PAGE)).toBeNull();
        expect(screen.queryByText(SUCCESS_TOAST)).toBeNull();
        expect(screen.getByRole("button", {name: "Create Account"}).disabled).toBe(false);
    });

    it("blocks duplicate submits while saving", async () => {
        const deferred = createDeferred();
        updateUser.mockReturnValue(deferred.promise);
        await renderPage();

        fillPhoneNumber();
        clickCreate();

        await waitFor(() => {
            expect(updateUser).toHaveBeenCalledTimes(1);
        });
        expect(screen.getByRole("button", {name: "Create Account"}).disabled).toBe(true);

        clickCreate();
        fireEvent.submit(screen.getByRole("button", {name: "Create Account"}).closest("form"));
        expect(updateUser).toHaveBeenCalledTimes(1);

        await act(async () => {
            deferred.resolve(true);
        });

        expect(await screen.findByText(HOME_PAGE)).toBeTruthy();
    });

    it("falls back to the provider picture when the upload rejects, and still saves", async () => {
        uploadFile.mockRejectedValue(new Error("storage offline"));
        updateUser.mockResolvedValue(true);
        await renderPage();

        const picture = new File(["img"], "me.png", {type: "image/png"});
        fireEvent.change(document.body.querySelector('input[type="file"]'), {
            target: {files: [picture]},
        });
        fillPhoneNumber();
        clickCreate();

        expect(await screen.findByText(/Something went wrong during picture upload/i)).toBeTruthy();
        expect(await screen.findByText(HOME_PAGE)).toBeTruthy();
        expect(uploadFile).toHaveBeenCalledWith(picture, "user-profile-pictures");
        expect(updateUser).toHaveBeenCalledWith(
            expect.objectContaining({profilePic: "https://example.com/provider.png"}),
            "user-1"
        );
    });

    describe("names from the sign-in provider", () => {
        it("keeps a one-word provider name and leaves the last name empty", async () => {
            updateUser.mockResolvedValue(true);
            await renderPage({sessionUser: providerUser("Cher")});

            expect(screen.getByLabelText(/First Name/).value).toBe("Cher");
            expect(screen.getByLabelText(/Last Name/).value).toBe("");

            fillPhoneNumber();
            clickCreate();

            expect(await screen.findByText(HOME_PAGE)).toBeTruthy();
            expect(updateUser).toHaveBeenCalledWith(
                expect.objectContaining({displayName: "Cher"}),
                "user-1"
            );
        });

        it("keeps every part of a multipart provider name", async () => {
            updateUser.mockResolvedValue(true);
            await renderPage({sessionUser: providerUser("Mary Ann van der Berg")});

            expect(screen.getByLabelText(/First Name/).value).toBe("Mary");
            expect(screen.getByLabelText(/Last Name/).value).toBe("Ann van der Berg");

            fillPhoneNumber();
            clickCreate();

            expect(await screen.findByText(HOME_PAGE)).toBeTruthy();
            expect(updateUser).toHaveBeenCalledWith(
                expect.objectContaining({displayName: "Mary Ann van der Berg"}),
                "user-1"
            );
        });

        it("leaves names empty for an email/password account", async () => {
            await renderPage({records: {"user-1": {isThirdParty: false}}});

            expect(screen.getByLabelText(/First Name/).value).toBe("");
            expect(screen.getByLabelText(/Last Name/).value).toBe("");
            expect(screen.getByLabelText(/Email/).value).toBe("parent@example.com");
        });

        it("fills the provider name when the users table arrives after the first render", async () => {
            // null: the users table has loaded but has no record for this user yet.
            const {rerenderPage} = await renderPage({records: null});

            rerenderPage(allUsers);

            expect(screen.getByLabelText(/First Name/).value).toBe("Pat");
            expect(screen.getByLabelText(/Last Name/).value).toBe("Parent");
        });

        it("keeps typed names when the users table updates again", async () => {
            const {rerenderPage} = await renderPage();

            fireEvent.change(screen.getByLabelText(/First Name/), {target: {value: "Robin"}});
            rerenderPage({...allUsers, "someone-else": {isThirdParty: false}});

            expect(screen.getByLabelText(/First Name/).value).toBe("Robin");
        });
    });
});

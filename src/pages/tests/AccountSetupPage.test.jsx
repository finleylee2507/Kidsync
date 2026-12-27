import React from "react";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {act, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {Link, MemoryRouter, Route, Routes} from "react-router-dom";
import {toast, ToastContainer} from "react-toastify";
import AccountSetupPage from "../AccountSetupPage";
import ProtectedRoute from "../../routes/ProtectedRoute";
import {SessionContext} from "../../context/SessionProvider";
import {updateUser} from "../../services/firebase/accounts";
import {uploadFile} from "../../services/firebase/storage";

vi.mock("../../services/firebase/accounts", async () => (await import("../../tests/firebaseMock")).firebaseMock);
vi.mock("../../services/firebase/storage", async () => (await import("../../tests/firebaseMock")).firebaseMock);

const SUCCESS_TOAST = /Welcome to Kidsync!$/i;
const ERROR_TOAST = /Something went wrong/i;
const HOME_PAGE = "Home page";

const user = {
    uid: "user-1",
    email: "parent@example.com",
    displayName: "Pat Parent",
    photoURL: "https://example.com/provider.png",
};

// Shaped like the record sign-in provisioning writes.
const providerRecord = (displayName = user.displayName) => ({
    id: "user-1", displayName, email: user.email, isThirdParty: true,
});

const allUsers = {
    "user-1": providerRecord(),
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
    <MemoryRouter initialEntries={["/create-profile"]}>
        <SessionContext.Provider value={{user: sessionUser, allUsers: records, profile: records?.[sessionUser.uid]}}>
            <ToastContainer/>
            <Link to="/elsewhere">Leave setup</Link>
            <Routes>
                <Route path="/create-profile" element={<ProtectedRoute allowIncompleteProfile><AccountSetupPage/></ProtectedRoute>}/>
                <Route path="/home" element={<div>{HOME_PAGE}</div>}/>
                <Route path="/elsewhere" element={<h1>Chosen page</h1>}/>
            </Routes>
        </SessionContext.Provider>
    </MemoryRouter>
);

const renderPage = async ({sessionUser = user, records = allUsers} = {}) => {
    const view = render(pageTree(sessionUser, records));

    await waitForToastContainer();

    return {
        rerenderPage: (nextRecords) => view.rerender(pageTree(sessionUser, nextRecords)),
    };
};

const fillPhoneNumber = () => {
    fireEvent.change(screen.getByLabelText(/Phone Number/), {
        target: {value: "+1 (555) 123-4567"},
    });
};

const clickCreate = () => {
    fireEvent.click(screen.getByRole("button", {name: "Save and continue"}));
};

describe("AccountSetupPage", () => {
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

    it("keeps a failed save retryable and replaces its error toast on success", async () => {
        updateUser.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
        await renderPage();

        fillPhoneNumber();
        clickCreate();

        expect(await screen.findByText(ERROR_TOAST)).toBeTruthy();
        expect(screen.queryByText(HOME_PAGE)).toBeNull();
        expect(screen.queryByText(SUCCESS_TOAST)).toBeNull();
        expect(screen.getByRole("button", {name: "Save and continue"}).disabled).toBe(false);

        clickCreate();
        expect(await screen.findByText(HOME_PAGE)).toBeTruthy();
        expect(await screen.findByText(SUCCESS_TOAST)).toBeTruthy();
        expect(screen.queryByText(ERROR_TOAST)).toBeNull();
        expect(screen.getAllByRole("alert")).toHaveLength(1);
    });

    it("disables Save and continue while saving", async () => {
        const deferred = createDeferred();
        updateUser.mockReturnValue(deferred.promise);
        await renderPage();

        fillPhoneNumber();
        clickCreate();

        await waitFor(() => {
            expect(updateUser).toHaveBeenCalledTimes(1);
        });
        expect(screen.getByRole("button", {name: "Save and continue"}).disabled).toBe(true);

        clickCreate();
        expect(updateUser).toHaveBeenCalledTimes(1);

        await act(async () => {
            deferred.resolve(true);
        });

        expect(await screen.findByText(HOME_PAGE)).toBeTruthy();
    });

    it("falls back to the provider picture when the upload fails, and still saves", async () => {
        uploadFile.mockResolvedValue([false, ""]);
        updateUser.mockResolvedValue(true);
        await renderPage();

        const picture = new File(["img"], "me.png", {type: "image/png"});
        fireEvent.change(document.body.querySelector('input[type="file"]'), {
            target: {files: [picture]},
        });
        fillPhoneNumber();
        clickCreate();

        expect(await screen.findByText(/Profile created using your sign-in picture/)).toBeTruthy();
        expect(await screen.findByText(HOME_PAGE)).toBeTruthy();
        expect(screen.queryByText(SUCCESS_TOAST)).toBeNull();
        expect(screen.getAllByRole("alert")).toHaveLength(1);
        expect(uploadFile).toHaveBeenCalledWith(picture, "user-profile-pictures");
        expect(updateUser).toHaveBeenCalledWith(
            expect.objectContaining({profilePic: "https://example.com/provider.png"}),
            "user-1"
        );
    });

    describe("names from the saved users record", () => {
        it("keeps a one-word provider name and leaves the last name empty", async () => {
            updateUser.mockResolvedValue(true);
            await renderPage({records: {"user-1": providerRecord("Cher")}});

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
            await renderPage({records: {"user-1": providerRecord("Mary Ann van der Berg")}});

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
            await renderPage({records: {"user-1": {...providerRecord(""), isThirdParty: false}}});

            expect(screen.getByLabelText(/First Name/).value).toBe("");
            expect(screen.getByLabelText(/Last Name/).value).toBe("");
            expect(screen.getByLabelText(/Email/).value).toBe("parent@example.com");
        });

        it("waits at the route gate before initializing the provider name", async () => {
            const view = render(pageTree(user, undefined));
            expect(screen.getByText("Loading your account...")).toBeTruthy();
            expect(screen.queryByLabelText(/First Name/)).toBeNull();

            view.rerender(pageTree(user, allUsers));

            expect(screen.getByLabelText(/First Name/).value).toBe("Pat");
            expect(screen.getByLabelText(/Last Name/).value).toBe("Parent");
        });

        it("keeps typed names when the users table updates again", async () => {
            const {rerenderPage} = await renderPage();

            fireEvent.change(screen.getByLabelText(/First Name/), {target: {value: "Robin"}});
            rerenderPage({...allUsers, "someone-else": providerRecord("Someone Else")});

            expect(screen.getByLabelText(/First Name/).value).toBe("Robin");
        });
    });
});

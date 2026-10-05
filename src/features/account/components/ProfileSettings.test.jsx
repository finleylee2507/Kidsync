import React from "react";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {act, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import {toast, ToastContainer} from "react-toastify";
import ProfileEditor from "./ProfileSettings";
import {NavigationFixture} from "../../../test/NavigationFixture";
const ProfileSettings = (props) => <NavigationFixture renderPage={(navigate) =>
    <ProfileEditor {...props} onSaved={() => navigate("/home")}/>}/>;
import {updateUser} from "../../../services/firebase/accounts";
import {uploadFile} from "../../../services/firebase/storage";

vi.mock("../../../services/firebase/auth", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/accounts", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/dependents", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/sharing", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/storage", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../hooks/useAuthState", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../hooks/useDbData", async () => (await import("../../../test/firebaseMock")).firebaseMock);

const SUCCESS_TOAST = /Successfully updated profile/i;
const ERROR_TOAST = /Hmm\.\.\. Something went wrong/i;
const HOME_PAGE = "Home page";
const PHONE = "+1 (555) 123-4567";

const user = {uid: "user-1"};

const allUsers = {
    "user-1": {
        displayName: "Pat Parent",
        email: "parent@example.com",
        displayedPhoneNumber: PHONE,
        profilePic: "https://example.com/current.png",
    },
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

const pageTree = (records) => (
    <MemoryRouter initialEntries={["/profile-settings"]}>
        <ToastContainer/>
        <Routes>
            <Route
                path="/profile-settings"
                element={<ProfileSettings user={user} allUsers={records}/>}
            />
            <Route path="/home" element={<div>{HOME_PAGE}</div>}/>
        </Routes>
    </MemoryRouter>
);

const renderPage = async (records = allUsers) => {
    const view = render(pageTree(records));

    await waitForToastContainer();

    return {
        // A live users-table update arrives as a brand-new object.
        rerenderPage: (nextRecords) => view.rerender(pageTree(nextRecords)),
    };
};

const withName = (displayName) => ({
    "user-1": {...allUsers["user-1"], displayName},
});

const clickSave = () => {
    fireEvent.click(screen.getByRole("button", {name: "Save"}));
};

describe("ProfileSettings", () => {
    const originalCreateObjectURL = URL.createObjectURL;

    beforeEach(() => {
        updateUser.mockReset();
        uploadFile.mockReset();
    });

    afterEach(() => {
        act(() => {
            toast.dismiss();
        });
        URL.createObjectURL = originalCreateObjectURL;
    });

    it("pre-fills the labeled phone field from the saved profile", async () => {
        await renderPage();

        expect(screen.getByLabelText(/Phone Number/).value).toBe(PHONE);
    });

    it("saves and navigates home only when updateUser resolves true", async () => {
        updateUser.mockResolvedValue(true);
        await renderPage();

        clickSave();

        expect(await screen.findByText(HOME_PAGE)).toBeTruthy();
        expect(await screen.findByText(SUCCESS_TOAST)).toBeTruthy();
        expect(screen.getByRole("button", {name: "close"})).toBeDefined();
        expect(updateUser).toHaveBeenCalledTimes(1);
        expect(updateUser).toHaveBeenCalledWith(
            {
                displayName: "Pat Parent",
                email: "parent@example.com",
                phoneNumber: "15551234567",
                isProfileCompleted: true,
                profilePic: "https://example.com/current.png",
                displayedPhoneNumber: PHONE,
            },
            "user-1"
        );
    });

    it("saves a profile with no stored optional phone number", async () => {
        updateUser.mockResolvedValue(true);
        await renderPage({
            "user-1": {...allUsers["user-1"], displayedPhoneNumber: undefined},
        });
        clickSave();

        expect(await screen.findByText(HOME_PAGE)).toBeTruthy();
        expect(updateUser).toHaveBeenCalledWith(
            expect.objectContaining({phoneNumber: "", displayedPhoneNumber: ""}),
            "user-1"
        );
    });

    it("stays on the form and shows an error when updateUser resolves false", async () => {
        updateUser.mockResolvedValue(false);
        await renderPage();

        clickSave();

        expect(await screen.findByText(ERROR_TOAST)).toBeTruthy();
        expect(screen.queryByText(HOME_PAGE)).toBeNull();
        expect(screen.queryByText(SUCCESS_TOAST)).toBeNull();
        expect(screen.getByRole("button", {name: "Save"}).disabled).toBe(false);
    });

    it("treats a rejected updateUser as a failure", async () => {
        updateUser.mockRejectedValue(new Error("permission denied"));
        await renderPage();

        clickSave();

        expect(await screen.findByText(ERROR_TOAST)).toBeTruthy();
        expect(screen.queryByText(HOME_PAGE)).toBeNull();
        expect(screen.queryByText(SUCCESS_TOAST)).toBeNull();
        expect(screen.getByRole("button", {name: "Save"}).disabled).toBe(false);
    });

    it("blocks duplicate submits while saving", async () => {
        const deferred = createDeferred();
        updateUser.mockReturnValue(deferred.promise);
        await renderPage();

        clickSave();

        await waitFor(() => {
            expect(updateUser).toHaveBeenCalledTimes(1);
        });
        expect(screen.getByRole("button", {name: "Save"}).disabled).toBe(true);

        clickSave();
        fireEvent.submit(screen.getByRole("button", {name: "Save"}).closest("form"));
        expect(updateUser).toHaveBeenCalledTimes(1);

        await act(async () => {
            deferred.resolve(true);
        });

        expect(await screen.findByText(HOME_PAGE)).toBeTruthy();
    });

    it("keeps the current picture when the upload rejects, and still saves", async () => {
        // jsdom has no createObjectURL; the avatar preview needs it.
        URL.createObjectURL = vi.fn(() => "blob:preview");
        uploadFile.mockRejectedValue(new Error("storage offline"));
        updateUser.mockResolvedValue(true);
        await renderPage();

        const picture = new File(["img"], "me.png", {type: "image/png"});
        fireEvent.change(document.body.querySelector('input[type="file"]'), {
            target: {files: [picture]},
        });
        clickSave();

        expect(await screen.findByText(/Error during profile picture upload/i)).toBeTruthy();
        expect(await screen.findByText(HOME_PAGE)).toBeTruthy();
        expect(uploadFile).toHaveBeenCalledWith(picture, "user-profile-pictures");
        expect(updateUser).toHaveBeenCalledWith(
            expect.objectContaining({profilePic: "https://example.com/current.png"}),
            "user-1"
        );
    });

    it("does not log the phone number while validating", async () => {
        const logSpy = vi.spyOn(console, "log");
        updateUser.mockResolvedValue(true);
        await renderPage();

        clickSave();
        expect(await screen.findByText(HOME_PAGE)).toBeTruthy();

        const loggedText = logSpy.mock.calls.flat().map(String).join(" ");
        logSpy.mockRestore();
        expect(loggedText).not.toContain("555");
    });

    describe("names", () => {
        it("keeps a one-word name and leaves the last name empty", async () => {
            updateUser.mockResolvedValue(true);
            await renderPage(withName("Cher"));

            expect(screen.getByLabelText(/First Name/).value).toBe("Cher");
            expect(screen.getByLabelText(/Last Name/).value).toBe("");

            clickSave();

            expect(await screen.findByText(HOME_PAGE)).toBeTruthy();
            expect(updateUser).toHaveBeenCalledWith(
                expect.objectContaining({displayName: "Cher"}),
                "user-1"
            );
        });

        it("keeps every part of a multipart name", async () => {
            updateUser.mockResolvedValue(true);
            await renderPage(withName("Mary Ann van der Berg"));

            expect(screen.getByLabelText(/First Name/).value).toBe("Mary");
            expect(screen.getByLabelText(/Last Name/).value).toBe("Ann van der Berg");

            clickSave();

            expect(await screen.findByText(HOME_PAGE)).toBeTruthy();
            expect(updateUser).toHaveBeenCalledWith(
                expect.objectContaining({displayName: "Mary Ann van der Berg"}),
                "user-1"
            );
        });

        it("does not save extra spaces around the name", async () => {
            updateUser.mockResolvedValue(true);
            await renderPage(withName("  Pat   Parent  "));

            expect(screen.getByLabelText(/First Name/).value).toBe("Pat");
            expect(screen.getByLabelText(/Last Name/).value).toBe("Parent");
        });
    });

    describe("live users-table updates", () => {
        it("keeps unsaved edits when another user's record changes", async () => {
            const {rerenderPage} = await renderPage();

            fireEvent.change(screen.getByLabelText(/First Name/), {target: {value: "Robin"}});

            rerenderPage({
                ...allUsers,
                "someone-else": {displayName: "Other Person", email: "other@example.com"},
            });

            expect(screen.getByLabelText(/First Name/).value).toBe("Robin");
            expect(screen.getByLabelText(/Last Name/).value).toBe("Parent");
        });

        it("keeps unsaved edits when the same saved record arrives again", async () => {
            const {rerenderPage} = await renderPage();

            fireEvent.change(screen.getByLabelText(/Last Name/), {target: {value: "Guardian"}});

            rerenderPage({"user-1": {...allUsers["user-1"]}});

            expect(screen.getByLabelText(/First Name/).value).toBe("Pat");
            expect(screen.getByLabelText(/Last Name/).value).toBe("Guardian");
        });

        it("shows a saved change to this profile when there are no unsaved edits", async () => {
            const {rerenderPage} = await renderPage();

            rerenderPage(withName("Sam Sitter"));

            expect(screen.getByLabelText(/First Name/).value).toBe("Sam");
            expect(screen.getByLabelText(/Last Name/).value).toBe("Sitter");
        });

        it("fills the form when the users table arrives after the first render", async () => {
            // null is what RTDB gives before this user's record exists.
            const {rerenderPage} = await renderPage(null);

            expect(screen.getByLabelText(/First Name/).value).toBe("");

            rerenderPage(allUsers);

            expect(screen.getByLabelText(/First Name/).value).toBe("Pat");
            expect(screen.getByLabelText(/Phone Number/).value).toBe(PHONE);
        });
    });
});

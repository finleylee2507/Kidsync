import React from "react";
import {afterEach, beforeEach, describe, expect, test, vi} from "vitest";
import {act, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import {ToastContainer, toast} from "react-toastify";
import GrantAccessDialog from "../GrantAccessDialog";
import {NavigationFixture} from "../../../../tests/NavigationFixture";
import {SessionFixture} from "../../../../tests/SessionFixture";
import {findUserId} from "../../../../services/firebase/accounts";
import {saveAccess} from "../../../../services/firebase/sharing";
import {addNotification} from "../../../../services/firebase/notifications";
import {caretaker, dependent, owner} from "../../../../tests/fixtures";

const GrantAccessRoute = (props) => <NavigationFixture renderPage={(navigate) => <GrantAccessDialog {...props}
    onClose={() => {
        props.onClose();
        navigate("/dependents");
    }}/>}/>;

vi.mock("../../../../services/firebase/auth", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/accounts", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/dependents", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/sharing", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/notifications", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/storage", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../hooks/useDbData", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);

const originalFetch = globalThis.fetch;
let network;
let closeModal;

const renderShare = async (dependentRecord = {...dependent, caretakers: undefined}) => {
    closeModal = vi.fn();
    render(
        <SessionFixture user={{uid: owner.id}} allUsers={{[owner.id]: owner}}>
            <MemoryRouter initialEntries={["/share"]}>
                <ToastContainer/>
                <Routes>
                    <Route path="/share" element={
                        <GrantAccessRoute dependent={dependentRecord} opened onClose={closeModal}/>
                    }/>
                    <Route path="/dependents" element={<h1>Shared profiles</h1>}/>
                </Routes>
            </MemoryRouter>
        </SessionFixture>
    );
    await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
    });
};

const fillShare = () => {
    fireEvent.change(screen.getByPlaceholderText("Caretaker email"), {
        target: {value: "jordan@example.test"},
    });
    fireEvent.click(screen.getByLabelText("Babysitter"));
};

beforeEach(() => {
    findUserId.mockReset();
    findUserId.mockResolvedValue([true, caretaker.id]);
    saveAccess.mockReset();
    saveAccess.mockResolvedValue(true);
    network = vi.fn().mockResolvedValue({ok: true});
    globalThis.fetch = network;
});

afterEach(() => {
    globalThis.fetch = originalFetch;
    toast.dismiss();
});

describe("profile sharing", () => {
    test("shares with the person who owns the email, in any letter case", async () => {
        await renderShare();
        fillShare();
        fireEvent.change(screen.getByPlaceholderText("Caretaker email"), {target: {value: "Jordan@Example.test"}});
        fireEvent.click(screen.getByLabelText("Basic"));
        fireEvent.click(screen.getByRole("button", {name: "Grant Access"}));

        expect(await screen.findByRole("heading", {name: "Shared profiles"})).toBeDefined();
        expect(findUserId).toHaveBeenCalledWith("jordan@example,test");
        expect(saveAccess).toHaveBeenCalledWith({
            childId: dependent.id,
            caretakerId: caretaker.id,
            link: {permissions: {emergency: true, basic: true}, relationship: "babysitter"},
        });
        expect(addNotification).toHaveBeenCalledWith("caretaker-id",
            {type: "shared", actorName: "Alex Demo", childName: "Sam", childId: "child-id"});
        expect(closeModal).toHaveBeenCalledTimes(1);
        expect(network.mock.calls.length).toBe(0);
    });

    test.each([
        ["someone who already has access", [true, caretaker.id], /already shared this profile/i],
        ["yourself", [true, owner.id], /can't grant access to yourself/i],
        ["an email nobody uses", [true, null], /no user registered/i],
        ["an email that couldn't be looked up", [false, null], /couldn't look up this email/i],
    ])("refuses to share with %s", async (who, lookup, message) => {
        findUserId.mockResolvedValue(lookup);
        await renderShare(dependent);
        fillShare();
        fireEvent.click(screen.getByRole("button", {name: "Grant Access"}));

        expect(await screen.findByText(message)).toBeDefined();
        expect(saveAccess).not.toHaveBeenCalled();
    });

    test("shows an invalid email error without writing", async () => {
        await renderShare();
        fillShare();
        fireEvent.change(screen.getByPlaceholderText("Caretaker email"), {
            target: {value: "not-an-email"},
        });
        fireEvent.click(screen.getByRole("button", {name: "Grant Access"}));

        expect(await screen.findByText("Please enter a valid email")).toBeDefined();
        await waitFor(() => {
            expect(screen.getByRole("button", {name: "Grant Access"}).disabled).toBe(false);
        });
        expect(saveAccess).not.toHaveBeenCalled();
        expect(closeModal).not.toHaveBeenCalled();
    });

    test("submits only once while the write is pending", async () => {
        saveAccess.mockReturnValue(new Promise(() => {}));
        await renderShare();
        fillShare();
        const submit = screen.getByRole("button", {name: "Grant Access"});
        fireEvent.click(submit);
        await waitFor(() => expect(saveAccess).toHaveBeenCalledTimes(1));
        fireEvent.click(submit);

        expect(submit.disabled).toBe(true);
        expect(saveAccess).toHaveBeenCalledTimes(1);
    });

    test("keeps the form open after a failed write", async () => {
        saveAccess.mockResolvedValue(false);
        await renderShare();
        fillShare();
        fireEvent.click(screen.getByRole("button", {name: "Grant Access"}));

        expect(await screen.findByText(/Something went wrong/i)).toBeDefined();
        expect(screen.getByRole("dialog")).toBeDefined();
        expect(screen.getByRole("button", {name: "Grant Access"}).disabled).toBe(false);
        expect(closeModal).not.toHaveBeenCalled();
    });
});

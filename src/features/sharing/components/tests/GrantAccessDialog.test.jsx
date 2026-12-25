import React from "react";
import {afterEach, beforeEach, describe, expect, test, vi} from "vitest";
import {act, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import {ToastContainer, toast} from "react-toastify";
import GrantAccessDialog from "../GrantAccessDialog";
import {NavigationFixture} from "../../../../tests/NavigationFixture";
import {SessionFixture} from "../../../../tests/SessionFixture";
import {addNewClient} from "../../../../services/firebase/sharing";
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

const renderShare = async ({
    caretakerRecord = {...caretaker, clients: []},
    dependentRecord = {...dependent, caretakers: []},
} = {}) => {
    closeModal = vi.fn();
    render(
        <SessionFixture user={{uid: owner.id}} allUsers={{[owner.id]: owner, [caretaker.id]: caretakerRecord}}>
            <MemoryRouter initialEntries={["/share"]}>
                <ToastContainer/>
                <Routes>
                    <Route path="/share" element={
                        <GrantAccessRoute dependent={dependentRecord}
                            emailToID={{
                                "82a430687bf78d6812c1fb0c12180dbdb9f4e3ff537dba38e0895c47ea93622d": caretaker.id,
                            }}
                            opened onClose={closeModal}/>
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
    addNewClient.mockReset();
    addNewClient.mockResolvedValue(true);
    network = vi.fn().mockResolvedValue({ok: true});
    globalThis.fetch = network;
});

afterEach(() => {
    globalThis.fetch = originalFetch;
    toast.dismiss();
});

describe("profile sharing", () => {
    test("preserves keyed existing client and caretaker links when granting access", async () => {
        await renderShare({
            caretakerRecord: {...caretaker, clients: {3: {id: "other-child", permissions: ["basic"]}}},
            dependentRecord: {...dependent, caretakers: {5: {id: "other-user", permissions: ["basic"]}}},
        });
        fillShare();
        fireEvent.click(screen.getByRole("button", {name: "Grant Access"}));
        expect(await screen.findByRole("heading", {name: "Shared profiles"})).toBeDefined();
        expect(addNewClient).toHaveBeenCalledWith(
            {clients: [
                {id: "other-child", permissions: ["basic"]},
                {id: "child-id", permissions: ["emergency"], relationship: "babysitter"},
            ]},
            {caretakers: [
                {id: "other-user", permissions: ["basic"]},
                {id: "caretaker-id", permissions: ["emergency"], relationship: "babysitter"},
            ]}, "caretaker-id", "child-id"
        );
        expect(addNotification).toHaveBeenCalledWith("caretaker-id",
            {type: "shared", actorName: "Alex Demo", childName: "Sam"});
    });

    test("rejects duplicate sharing from a keyed caretaker list", async () => {
        await renderShare({dependentRecord: {...dependent, caretakers: {4: dependent.caretakers[0]}}});
        fillShare();
        fireEvent.click(screen.getByRole("button", {name: "Grant Access"}));

        expect(await screen.findByText(/already shared this profile/i)).toBeDefined();
        expect(addNewClient).not.toHaveBeenCalled();
    });
    test("grants access using email and relationship", async () => {
        await renderShare();
        fillShare();
        fireEvent.click(screen.getByRole("button", {name: "Grant Access"}));

        expect(await screen.findByRole("heading", {name: "Shared profiles"})).toBeDefined();
        expect(addNewClient).toHaveBeenCalledWith(
            {clients: [
                {id: dependent.id, permissions: ["emergency"], relationship: "babysitter"},
            ]},
            {caretakers: [{id: caretaker.id, permissions: ["emergency"], relationship: "babysitter"}]},
            caretaker.id,
            dependent.id
        );
        expect(closeModal).toHaveBeenCalledTimes(1);
        expect(network.mock.calls.length).toBe(0);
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
        expect(addNewClient).not.toHaveBeenCalled();
        expect(closeModal).not.toHaveBeenCalled();
    });

    test("submits only once while the write is pending", async () => {
        addNewClient.mockReturnValue(new Promise(() => {}));
        await renderShare();
        fillShare();
        const submit = screen.getByRole("button", {name: "Grant Access"});
        fireEvent.click(submit);
        await waitFor(() => expect(addNewClient).toHaveBeenCalledTimes(1));
        fireEvent.click(submit);

        expect(submit.disabled).toBe(true);
        expect(addNewClient).toHaveBeenCalledTimes(1);
    });

    test("keeps the form open after a failed write", async () => {
        addNewClient.mockResolvedValue(false);
        await renderShare();
        fillShare();
        fireEvent.click(screen.getByRole("button", {name: "Grant Access"}));

        expect(await screen.findByText(/Something went wrong/i)).toBeDefined();
        expect(screen.getByRole("dialog")).toBeDefined();
        expect(screen.getByRole("button", {name: "Grant Access"}).disabled).toBe(false);
        expect(closeModal).not.toHaveBeenCalled();
    });
});

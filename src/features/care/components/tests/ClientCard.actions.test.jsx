import React from "react";
import {beforeEach, describe, expect, test, vi} from "vitest";
import {act, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {ToastContainer} from "react-toastify";
import ClientCard from "../ClientCard";
import {updateUser} from "../../../../services/firebase/accounts";
import {caretaker, dependent} from "../../../../tests/fixtures";

vi.mock("../../../../services/firebase/auth", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/accounts", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/dependents", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/sharing", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/storage", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../hooks/useAuthState", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../hooks/useDbData", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);

const renderCard = (record = caretaker) => render(
    <MemoryRouter>
        <ToastContainer/>
        <ClientCard client={dependent} profile={record}/>
    </MemoryRouter>
);

beforeEach(() => {
    vi.clearAllMocks();
});

describe("client care actions", () => {
    test("ignores repeated pickup while pending and releases after success", async () => {
        let resolve;
        updateUser.mockReturnValue(new Promise((done) => { resolve = done; }));
        renderCard();
        const button = screen.getByRole("button", {name: "Pick Up"});

        fireEvent.click(button);
        fireEvent.click(button);
        expect(updateUser).toHaveBeenCalledTimes(1);
        expect(button.disabled).toBe(true);

        await act(async () => resolve(true));
        await waitFor(() => expect(button.disabled).toBe(false));
    });

    test("replaces failed pickup feedback with the successful retry result", async () => {
        updateUser.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
        renderCard();

        await act(async () => fireEvent.click(screen.getByRole("button", {name: "Pick Up"})));
        expect(await screen.findByText(/Hmm something went wrong/)).toBeTruthy();
        await act(async () => fireEvent.click(screen.getByRole("button", {name: "Pick Up"})));
        expect(await screen.findByText(/You've picked up the client/)).toBeTruthy();
        expect(screen.queryByText(/Hmm something went wrong/)).toBeNull();
        expect(screen.getAllByRole("alert")).toHaveLength(1);
        expect(updateUser).toHaveBeenCalledTimes(2);
    });

    test("pickup accepts keyed lists and updates only the care list", async () => {
        updateUser.mockResolvedValue(true);
        renderCard({...caretaker, currentlyInCare: {3: "other-child"}});

        await act(async () => fireEvent.click(screen.getByRole("button", {name: "Pick Up"})));
        await waitFor(() => expect(updateUser).toHaveBeenCalledWith(
            {currentlyInCare: ["other-child", "child-id"]}, "caretaker-id"
        ));
    });

    test("dropoff removes only this child from keyed care lists", async () => {
        updateUser.mockResolvedValue(true);
        renderCard({...caretaker, currentlyInCare: {2: "child-id", 4: "other-child"}});

        await act(async () => fireEvent.click(screen.getByRole("button", {name: "Drop Off"})));
        await waitFor(() => expect(updateUser).toHaveBeenCalledWith(
            {currentlyInCare: ["other-child"]}, "caretaker-id"
        ));
    });
});

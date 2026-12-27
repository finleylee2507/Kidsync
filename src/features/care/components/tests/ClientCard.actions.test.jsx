import React from "react";
import {beforeEach, describe, expect, test, vi} from "vitest";
import {act, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {ToastContainer} from "react-toastify";
import ClientCard from "../ClientCard";
import {updateUser} from "../../../../services/firebase/accounts";
import {addNotification} from "../../../../services/firebase/notifications";
import {caretaker, dependent} from "../../../../tests/fixtures";

vi.mock("../../../../services/firebase/auth", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/accounts", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/dependents", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/sharing", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/notifications", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
vi.mock("../../../../services/firebase/storage", async () => (await import("../../../../tests/firebaseMock")).firebaseMock);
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
        expect(await screen.findByText(/Something went wrong/)).toBeTruthy();
        await act(async () => fireEvent.click(screen.getByRole("button", {name: "Pick Up"})));
        expect(await screen.findByText(/Sam is now in your care/)).toBeTruthy();
        expect(screen.queryByText(/Something went wrong/)).toBeNull();
        expect(screen.getAllByRole("alert")).toHaveLength(1);
        expect(updateUser).toHaveBeenCalledTimes(2);
    });

    test("pickup changes only this child in the care list", async () => {
        updateUser.mockResolvedValue(true);
        renderCard({...caretaker, currentlyInCare: {"other-child": true}});

        await act(async () => fireEvent.click(screen.getByRole("button", {name: "Pick Up"})));
        await waitFor(() => expect(updateUser).toHaveBeenCalledWith(
            {"currentlyInCare/child-id": true}, "caretaker-id"
        ));
    });

    test("tells the parent about a pickup, which still succeeds if the message can't be saved", async () => {
        updateUser.mockResolvedValue(true);
        addNotification.mockResolvedValueOnce(false);
        renderCard();

        await act(async () => fireEvent.click(screen.getByRole("button", {name: "Pick Up"})));

        expect(await screen.findByText(/Sam is now in your care/)).toBeTruthy();
        expect(addNotification).toHaveBeenCalledWith("owner-id",
            {type: "pickedUp", actorName: "Jordan Demo", childName: "Sam", childId: "child-id"});
    });

    test("doesn't tell the parent about a pickup that failed", async () => {
        updateUser.mockResolvedValue(false);
        renderCard();

        await act(async () => fireEvent.click(screen.getByRole("button", {name: "Pick Up"})));

        expect(await screen.findByText(/Something went wrong/)).toBeTruthy();
        expect(addNotification).not.toHaveBeenCalled();
    });

    test("tells the parent when emergency info is opened", () => {
        renderCard();

        fireEvent.click(screen.getByRole("button", {name: "Emergency info"}));

        expect(addNotification).toHaveBeenCalledWith("owner-id",
            {type: "emergencyOpened", actorName: "Jordan Demo", childName: "Sam", childId: "child-id"});
    });

    test("dropoff removes only this child from the care list", async () => {
        updateUser.mockResolvedValue(true);
        renderCard({...caretaker, currentlyInCare: {"child-id": true, "other-child": true}});

        await act(async () => fireEvent.click(screen.getByRole("button", {name: "Drop Off"})));
        await waitFor(() => expect(updateUser).toHaveBeenCalledWith(
            {"currentlyInCare/child-id": null}, "caretaker-id"
        ));
    });
});

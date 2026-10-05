import React from "react";
import {beforeEach, describe, expect, test, vi} from "vitest";
import {act, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {toast} from "react-toastify";
import ClientCard from "./ClientCard";
import {updateUser} from "../../../services/firebase/accounts";
import {caretaker, dependent} from "../../../test/fixtures";

vi.mock("../../../services/firebase/auth", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/accounts", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/dependents", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/sharing", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/storage", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../hooks/useAuthState", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../hooks/useDbData", async () => (await import("../../../test/firebaseMock")).firebaseMock);

const renderCard = (record = caretaker) => render(
    <MemoryRouter>
        <ClientCard client={dependent} currentUser={record} permissions={["emergency"]} href="/clients/child-id" emergencyHref="/clients/child-id?view=emergency" />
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

    test("shows rejected pickup feedback and allows retry", async () => {
        const error = vi.spyOn(toast, "error");
        updateUser.mockRejectedValueOnce(new Error("Offline")).mockResolvedValueOnce(true);
        renderCard();

        await act(async () => fireEvent.click(screen.getByRole("button", {name: "Pick Up"})));
        await waitFor(() => expect(error).toHaveBeenCalled());
        await act(async () => fireEvent.click(screen.getByRole("button", {name: "Pick Up"})));
        await waitFor(() => expect(updateUser).toHaveBeenCalledTimes(2));
        error.mockRestore();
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

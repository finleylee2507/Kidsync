import React from "react";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {act, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import ResetPasswordPage from "../ResetPasswordPage";
import {sendPasswordRecoveryEmail} from "../../services/firebase/auth";

vi.mock("../../services/firebase/auth", async () => (await import("../../tests/firebaseMock")).firebaseMock);

const SUCCESS_TEXT = /Password recovery email sent/i;
const ERROR_TEXT = /Something went wrong/i;

const createDeferred = () => {
    let resolve;
    const promise = new Promise((done) => {
        resolve = done;
    });

    return {promise, resolve};
};

const renderPage = () => {
    render(
        <MemoryRouter>
            <ResetPasswordPage/>
        </MemoryRouter>
    );
};

const submitEmail = (email = "parent@example.com") => {
    fireEvent.change(screen.getByLabelText(/Email/), {target: {value: email}});
    fireEvent.click(screen.getByRole("button", {name: "Continue"}));
};

describe("ResetPasswordPage", () => {
    beforeEach(() => {
        sendPasswordRecoveryEmail.mockReset();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("shows success only after the reset email call resolves true", async () => {
        sendPasswordRecoveryEmail.mockResolvedValue(true);
        renderPage();

        submitEmail();

        expect(await screen.findByText(SUCCESS_TEXT)).toBeTruthy();
        expect(screen.getByText("Success")).toBeTruthy();
        expect(sendPasswordRecoveryEmail).toHaveBeenCalledTimes(1);
        expect(sendPasswordRecoveryEmail).toHaveBeenCalledWith("parent@example.com");
    });

    it("shows an error when the reset email call resolves false", async () => {
        sendPasswordRecoveryEmail.mockResolvedValue(false);
        renderPage();

        submitEmail();

        expect(await screen.findByText(ERROR_TEXT)).toBeTruthy();
        expect(screen.getByText("Error")).toBeTruthy();
        expect(screen.queryByText(SUCCESS_TEXT)).toBeNull();
    });

    it("disables Continue while the request is pending, then releases", async () => {
        const deferred = createDeferred();
        sendPasswordRecoveryEmail.mockReturnValue(deferred.promise);
        renderPage();

        submitEmail();
        fireEvent.click(screen.getByRole("button", {name: "Continue"}));

        expect(sendPasswordRecoveryEmail).toHaveBeenCalledTimes(1);
        expect(screen.getByRole("button", {name: "Continue"}).disabled).toBe(true);

        deferred.resolve(false);

        expect(await screen.findByText(ERROR_TEXT)).toBeTruthy();
        await waitFor(() => {
            expect(screen.getByRole("button", {name: "Continue"}).disabled).toBe(false);
        });
    });

    it("clears an earlier success when a retry fails", async () => {
        sendPasswordRecoveryEmail.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
        renderPage();

        submitEmail();
        expect(await screen.findByText(SUCCESS_TEXT)).toBeTruthy();

        submitEmail("other@example.com");

        expect(await screen.findByText(ERROR_TEXT)).toBeTruthy();
        expect(screen.queryByText(SUCCESS_TEXT)).toBeNull();
        expect(screen.queryByText("Success")).toBeNull();
        expect(sendPasswordRecoveryEmail).toHaveBeenLastCalledWith("other@example.com");
    });

    it("does not let an earlier success timer hide a later error", async () => {
        vi.useFakeTimers({shouldAdvanceTime: true});
        sendPasswordRecoveryEmail.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
        renderPage();

        submitEmail();
        expect(await screen.findByText(SUCCESS_TEXT)).toBeTruthy();

        submitEmail();
        expect(await screen.findByText(ERROR_TEXT)).toBeTruthy();

        act(() => {
            vi.advanceTimersByTime(3500);
        });

        expect(screen.getByText(ERROR_TEXT)).toBeTruthy();
    });
});

import React from "react";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {act, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import ResetPasswordWithEmail from "./ResetPasswordForm";
import {sendPasswordRecoveryEmail} from "../../../services/firebase/auth";

vi.mock("../../../services/firebase/auth", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/accounts", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/dependents", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/sharing", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../services/firebase/storage", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../hooks/useAuthState", async () => (await import("../../../test/firebaseMock")).firebaseMock);
vi.mock("../../../hooks/useDbData", async () => (await import("../../../test/firebaseMock")).firebaseMock);

const SUCCESS_TEXT = /Password recovery email sent/i;
const ERROR_TEXT = /Something went wrong/i;

const createDeferred = () => {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => {
        resolve = res;
        reject = rej;
    });

    return {promise, resolve, reject};
};

const renderPage = () => {
    render(
        <MemoryRouter>
            <ResetPasswordWithEmail/>
        </MemoryRouter>
    );
};

const submitEmail = (email = "parent@example.com") => {
    fireEvent.change(screen.getByLabelText(/Email/), {target: {value: email}});
    fireEvent.click(screen.getByRole("button", {name: "Continue"}));
};

describe("ResetPasswordWithEmail", () => {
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

    it("shows an error when the reset email call rejects", async () => {
        sendPasswordRecoveryEmail.mockRejectedValue(new Error("network down"));
        renderPage();

        submitEmail();

        expect(await screen.findByText(ERROR_TEXT)).toBeTruthy();
        expect(screen.getByText("Error")).toBeTruthy();
        expect(screen.queryByText(SUCCESS_TEXT)).toBeNull();
    });

    it("blocks duplicate submits while the request is pending, then releases", async () => {
        const deferred = createDeferred();
        sendPasswordRecoveryEmail.mockReturnValue(deferred.promise);
        renderPage();

        submitEmail();
        fireEvent.click(screen.getByRole("button", {name: "Continue"}));
        fireEvent.submit(screen.getByRole("button", {name: "Continue"}).closest("form"));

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

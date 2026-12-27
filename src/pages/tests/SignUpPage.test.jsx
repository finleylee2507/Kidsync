import React from "react";
import {afterEach, beforeEach, describe, expect, test, vi} from "vitest";
import {act, fireEvent, render, screen} from "@testing-library/react";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import SignUpPage from "../SignUpPage";
import {createUserAccountWithEmail, signOut} from "../../services/firebase/auth";

vi.mock("../../services/firebase/auth", async () => (await import("../../tests/firebaseMock")).firebaseMock);

beforeEach(() => {
    vi.useFakeTimers();
    createUserAccountWithEmail.mockReset();
    signOut.mockReset();
});
afterEach(() => vi.useRealTimers());

const renderSignup = () => {
    render(
        <MemoryRouter initialEntries={["/sign-up-with-email"]}>
            <Routes>
                <Route path="/sign-up-with-email" element={<SignUpPage/>}/>
                <Route path="/" element={<h1>Sign In</h1>}/>
            </Routes>
        </MemoryRouter>
    );
    fireEvent.change(screen.getByLabelText(/^Email/), {target: {value: "demo@example.test"}});
    fireEvent.change(screen.getByLabelText(/^Password/), {target: {value: "fictional"}});
    fireEvent.change(screen.getByLabelText(/^Confirm Password/), {target: {value: "fictional"}});
};

const clickSignUp = () => fireEvent.click(screen.getByRole("button", {name: "Sign Up"}));

describe("signup completion", () => {
    test("waits for signout before opening the sign-in page", async () => {
        let finish;
        signOut.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
        createUserAccountWithEmail.mockResolvedValue([true, null]);
        renderSignup();

        await act(async () => clickSignUp());
        await act(async () => vi.advanceTimersByTime(1000));
        expect(signOut).toHaveBeenCalledTimes(1);
        expect(screen.queryByRole("heading", {name: "Sign In"})).toBeNull();

        await act(async () => finish());
        expect(screen.getByRole("heading", {name: "Sign In"})).toBeTruthy();
    });

    test("disables repeat signup clicks and keeps a failed request retryable", async () => {
        let finish;
        createUserAccountWithEmail.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
        renderSignup();

        await act(async () => clickSignUp());
        clickSignUp();
        expect(createUserAccountWithEmail).toHaveBeenCalledTimes(1);
        expect(screen.getByRole("button", {name: "Sign Up"}).disabled).toBe(true);

        await act(async () => finish([false, {code: "auth/email-already-in-use"}]));
        expect(screen.getByRole("button", {name: "Sign Up"}).disabled).toBe(false);
        expect(screen.getByText("Email is already in use.")).toBeTruthy();
    });
});

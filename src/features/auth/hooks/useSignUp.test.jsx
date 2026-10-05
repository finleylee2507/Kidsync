import {afterEach, beforeEach, describe, expect, test, vi} from "vitest";
import {act, renderHook} from "@testing-library/react";
import useSignUp from "./useSignUp";
import {createUserAccountWithEmail, signOut} from "../../../services/firebase/auth";

vi.mock("../../../services/firebase/auth", async () => (await import("../../../test/firebaseMock")).firebaseMock);

beforeEach(() => {
    vi.useFakeTimers();
    createUserAccountWithEmail.mockReset();
    signOut.mockReset();
});
afterEach(() => vi.useRealTimers());

describe("signup completion", () => {
    test("waits for signout before reporting completion", async () => {
        let finish;
        signOut.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
        createUserAccountWithEmail.mockResolvedValue([true, null]);
        const onComplete = vi.fn();
        const hook = renderHook(() => useSignUp({onComplete}));

        await act(async () => hook.result.current.submit({email: "demo@example.test", password: "fictional"}));
        await act(async () => vi.advanceTimersByTime(1000));
        expect(signOut).toHaveBeenCalledTimes(1);
        expect(onComplete).not.toHaveBeenCalled();
        await act(async () => finish());
        expect(onComplete).toHaveBeenCalledTimes(1);
    });

    test("blocks a repeated signup while the first request is pending", async () => {
        let finish;
        createUserAccountWithEmail.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
        const hook = renderHook(() => useSignUp({onComplete: vi.fn()}));
        await act(async () => {
            hook.result.current.submit({email: "demo@example.test", password: "fictional"});
            hook.result.current.submit({email: "demo@example.test", password: "fictional"});
        });

        expect(createUserAccountWithEmail).toHaveBeenCalledTimes(1);
        await act(async () => finish([false, {code: "auth/email-already-in-use"}]));
        expect(hook.result.current.isSubmitting).toBe(false);
        expect(hook.result.current.alert.message).toBe("Email is already in use.");
    });
});

import {act, renderHook} from "@testing-library/react";
import {beforeEach, expect, test, vi} from "vitest";
import {onAuthStateChanged} from "firebase/auth";
import {useAuthState} from "../useAuthState";

vi.mock("../../services/firebase/client", () => ({auth: {local: true}}));
vi.mock("firebase/auth", () => ({onAuthStateChanged: vi.fn()}));
let listener;
let unsubscribe;
beforeEach(() => {
    unsubscribe = vi.fn();
    onAuthStateChanged.mockImplementation((auth, callback) => {
        listener = callback;
        return unsubscribe;
    });
});

test("keeps loading, signed-in and signed-out states distinct", () => {
    const {result} = renderHook(() => useAuthState());
    expect(result.current).toBeUndefined();
    const user = {uid: "demo-user"};
    act(() => listener(user));
    expect(result.current).toBe(user);
    act(() => listener(null));
    expect(result.current).toBeNull();
});

test("stops observing auth after unmount", () => {
    const {unmount} = renderHook(() => useAuthState());
    unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
});

import React, {useContext} from "react";
import {act, render} from "@testing-library/react";
import {beforeEach, expect, test, vi} from "vitest";
import {SessionContext, SessionProvider} from "../SessionProvider";
import {subscribeToAuth} from "../../services/firebase/auth";

vi.mock("../../services/firebase/auth", () => ({subscribeToAuth: vi.fn(), signOut: vi.fn()}));
vi.mock("../../hooks/useDbData", () => ({useDbData: () => [undefined, null]}));

let listener;
let unsubscribe;
let session;

const ReadSession = () => {
    session = useContext(SessionContext);
    return null;
};

beforeEach(() => {
    unsubscribe = vi.fn();
    subscribeToAuth.mockImplementation((callback) => {
        listener = callback;
        return unsubscribe;
    });
});

test("keeps loading, signed-in and signed-out states distinct", () => {
    render(<SessionProvider><ReadSession/></SessionProvider>);
    expect(session.user).toBeUndefined();

    const user = {uid: "demo-user"};
    act(() => listener(user));
    expect(session.user).toBe(user);

    act(() => listener(null));
    expect(session.user).toBeNull();
});

test("stops observing auth after unmount", () => {
    const {unmount} = render(<SessionProvider><ReadSession/></SessionProvider>);
    unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
});

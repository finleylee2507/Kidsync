import {act, renderHook} from "@testing-library/react";
import {beforeEach, describe, expect, test, vi} from "vitest";
import {onValue, ref} from "firebase/database";
import {useDbData, useDbPaths} from "../useDbData";

vi.mock("../../services/firebase/client", () => ({database: {local: true}}));
vi.mock("firebase/database", () => ({ref: vi.fn((instance, path) => ({path})), onValue: vi.fn()}));
let subscriptions;

beforeEach(() => {
    subscriptions = [];
    vi.clearAllMocks();
    onValue.mockImplementation((reference, onData, onError) => {
        const off = vi.fn();
        subscriptions.push({reference, onData, onError, off});
        return off;
    });
});

describe("database subscription lifecycle", () => {
    test("shows pending data then the delivered snapshot", () => {
        const {result} = renderHook(() => useDbData("users/owner"));
        expect(result.current).toEqual([undefined, null]);
        act(() => subscriptions[0].onData({val: () => ({name: "Demo"})}));
        expect(result.current).toEqual([{name: "Demo"}, null]);
    });

    test.each([null, undefined, ""])("does not subscribe to the root for disabled path %s", (path) => {
        const {result} = renderHook(() => useDbData(path));
        expect(result.current).toEqual([undefined, null]);
        expect(ref).not.toHaveBeenCalled();
        expect(onValue).not.toHaveBeenCalled();
    });

    test("drops old data/errors and detaches the old listener on a path change", () => {
        const {result, rerender} = renderHook(({path}) => useDbData(path), {
            initialProps: {path: "users/first"},
        });
        act(() => subscriptions[0].onData({val: () => ({name: "First"})}));
        act(() => subscriptions[0].onError(new Error("Denied")));
        rerender({path: "users/second"});
        expect(subscriptions[0].off).toHaveBeenCalledTimes(1);
        expect(result.current).toEqual([undefined, null]);
        act(() => subscriptions[0].onData({val: () => ({name: "Stale"})}));
        expect(result.current).toEqual([undefined, null]);
        act(() => subscriptions[1].onData({val: () => ({name: "Second"})}));
        expect(result.current).toEqual([{name: "Second"}, null]);
    });

    test("clears data after a read error", () => {
        const {result} = renderHook(() => useDbData("users/owner"));
        act(() => subscriptions[0].onData({val: () => ({name: "Demo"})}));
        const error = new Error("Denied");
        act(() => subscriptions[0].onError(error));
        expect(result.current).toEqual([undefined, error]);
    });

    test("detaches its listener on unmount", () => {
        const {unmount} = renderHook(() => useDbData("users/owner"));
        unmount();
        expect(subscriptions[0].off).toHaveBeenCalledTimes(1);
    });
});

describe("listening to several paths", () => {
    const send = (path, value) => act(() => {
        subscriptions.filter(({reference}) => reference.path === path).at(-1).onData({val: () => value});
    });
    const renderPaths = (...paths) => renderHook((props) => useDbPaths(props.paths), {initialProps: {paths}});

    test("reads a path the rules refuse as missing and keeps the others", () => {
        const {result} = renderPaths("a", "b");
        send("a", 1);
        send("b", 2);
        act(() => subscriptions[1].onError(new Error("Denied")));

        expect(result.current).toEqual({values: {a: 1, b: null}, loading: false});
    });

    test("stays ready while one more path loads, and forgets removed paths", () => {
        const {result, rerender} = renderPaths("a");
        send("a", 1);

        rerender({paths: ["a", "b"]});
        expect(result.current).toEqual({values: {a: 1}, loading: false});
        send("b", 2);
        expect(result.current.values).toEqual({a: 1, b: 2});

        rerender({paths: ["b"]});
        expect(result.current.values).toEqual({b: 2});
    });
});

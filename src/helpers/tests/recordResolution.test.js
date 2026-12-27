import {describe, expect, test} from "vitest";
import {resolveMyChild, resolveSharedChild} from "../childSelectors";
import {caretaker, dependent, owner} from "../../tests/fixtures";

const ownerArgs = (record, profile = owner) => ({
    id: dependent.id, profile, records: {[dependent.id]: record},
});
const clientArgs = (record, profile = caretaker) => ({
    id: dependent.id, profile, records: {[dependent.id]: record},
});

describe("durable record resolution", () => {
    test("returns a complete owned record as stored", () => {
        expect(resolveMyChild(ownerArgs(dependent))).toBe(dependent);
    });

    test("rejects missing and unowned records", () => {
        expect(resolveMyChild(ownerArgs(undefined))).toBeNull();
        expect(resolveMyChild(ownerArgs(dependent, {...owner, dependents: undefined}))).toBeNull();
    });

    test("returns the child with the sections that loaded", () => {
        const client = {...dependent, visibleSections: ["emergency", "basic"]};

        expect(resolveSharedChild(clientArgs(client))).toEqual({client, permissions: ["emergency", "basic"]});
    });
});

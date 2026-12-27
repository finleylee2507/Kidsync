import {describe, expect, test} from "vitest";
import {resolveClientAccess} from "../../features/sharing/model/access";
import {resolveOwnedDependent} from "../../features/dependents/model/selectors";
import {caretaker, dependent, owner} from "../../tests/fixtures";

const ownerArgs = (record, profile = owner) => ({
    id: dependent.id, profile, records: {[dependent.id]: record},
});
const clientArgs = (record, permissions = ["basic"]) => ({
    id: dependent.id,
    profile: {...caretaker, clients: [{id: dependent.id, permissions}]},
    records: {[dependent.id]: record},
});

describe("durable record resolution", () => {
    test("returns a complete owned record as stored", () => {
        expect(resolveOwnedDependent(ownerArgs(dependent))).toBe(dependent);
    });

    test("rejects missing and unowned records", () => {
        expect(resolveOwnedDependent(ownerArgs(undefined))).toBeNull();
        expect(resolveOwnedDependent(ownerArgs(dependent, {...owner, dependents: []}))).toBeNull();
    });

    test("returns the child with the caretaker's current permissions", () => {
        const access = resolveClientAccess(clientArgs(dependent, ["emergency", "basic"]));

        expect(access).toEqual({client: dependent, permissions: ["emergency", "basic"]});
    });
});

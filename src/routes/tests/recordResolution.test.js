import {describe, expect, test} from "vitest";
import {resolveClientAccess} from "../../features/sharing/model/access";
import {resolveOwnedDependent} from "../../features/dependents/model/selectors";
import {caretaker, dependent, owner} from "../../tests/fixtures";

const ownerArgs = (record) => ({
    id: dependent.id, user: {uid: owner.id}, profile: owner, records: {[dependent.id]: record},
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
        expect(resolveOwnedDependent(ownerArgs({...dependent, creator: "someone-else"}))).toBeNull();
    });

    test("normalizes keyed current permissions to known sections only", () => {
        expect(resolveClientAccess(clientArgs(dependent, {0: "basic", 2: "emergency", 3: "admin", 4: 7}))
            .permissions).toEqual(["basic", "emergency"]);
        expect(resolveClientAccess(clientArgs(dependent, "basic")).permissions).toEqual([]);
        expect(resolveClientAccess({...clientArgs(dependent), profile: {clients: [{id: dependent.id}]}})
            .permissions).toEqual([]);
    });

});

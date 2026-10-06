import {describe, expect, test} from "vitest";
import {isDependentRecord} from "../../features/dependents/model/record";
import {resolveClientAccess} from "../../features/sharing/model/access";
import {resolveOwnedDependent} from "../../features/dependents/model/selectors";
import {caretaker, dependent, owner} from "../../tests/fixtures";

const bare = {id: dependent.id, creator: owner.id, basic: {firstName: "Sam", lastName: "Demo"}};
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

    test("opens a named owned record with missing optional sections as a repaired copy", () => {
        const record = resolveOwnedDependent(ownerArgs(bare));

        expect(record).toEqual(expect.objectContaining({id: dependent.id, reminders: "N/A"}));
        expect(record.documents.fsaDocuments).toBe("N/A");
        expect(record.basic.firstName).toBe("Sam");
    });

    test("still rejects unnamed, malformed and unowned records", () => {
        expect(resolveOwnedDependent(ownerArgs({id: dependent.id, creator: owner.id, basic: {}}))).toBeNull();
        expect(resolveOwnedDependent(ownerArgs({...dependent, reminders: [null]}))).toBeNull();
        expect(resolveOwnedDependent(ownerArgs({...bare, creator: "someone-else"}))).toBeNull();
        expect(resolveOwnedDependent(ownerArgs({...bare, id: "other-id"}))).toBeNull();
    });

    test("opens a caretaker client with missing optional sections", () => {
        const access = resolveClientAccess(clientArgs(bare));

        expect(access.client.documents.esaDocuments).toBe("N/A");
        expect(access.permissions).toEqual(["basic"]);
    });

    test("normalizes keyed current permissions to known sections only", () => {
        expect(resolveClientAccess(clientArgs(dependent, {0: "basic", 2: "emergency", 3: "admin", 4: 7}))
            .permissions).toEqual(["basic", "emergency"]);
        expect(resolveClientAccess(clientArgs(dependent, "basic")).permissions).toEqual([]);
        expect(resolveClientAccess({...clientArgs(dependent), profile: {clients: [{id: dependent.id}]}})
            .permissions).toEqual([]);
    });

    test("snapshot check accepts repairable records and rejects malformed ones", () => {
        expect(isDependentRecord(dependent)).toBe(true);
        expect(isDependentRecord(bare)).toBe(true);
        expect(isDependentRecord({id: dependent.id, basic: {}})).toBe(false);
        expect(isDependentRecord({...dependent, reminders: [null]})).toBe(false);
    });
});

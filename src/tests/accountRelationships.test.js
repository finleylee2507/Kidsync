import {describe, expect, test} from "vitest";
import {selectInCareIDs, selectVisibleClientIDs} from "../features/care/model/selectors";
import {selectOwnedDependentIDs} from "../features/dependents/model/selectors";
import {toList} from "../utils/list";

const link = {permissions: {emergency: true}, relationship: "Babysitter"};
const named = (id) => ({id, basic: {firstName: "Sam", lastName: id}});
const records = {"child-a": named("child-a"), "child-b": named("child-b")};

describe("toList", () => {
    test("keeps arrays, flattens keyed objects and treats missing values as empty", () => {
        expect(toList(["a", "b"])).toEqual(["a", "b"]);
        expect(toList({0: "a", 3: "b"})).toEqual(["a", "b"]);
        expect(toList(undefined)).toEqual([]);
        expect(toList(null)).toEqual([]);
        expect(toList("N/A")).toEqual([]);
    });
});

describe("account link selectors", () => {
    test("owned IDs skip deleted records", () => {
        const profile = {dependents: {"child-a": true, deleted: true}};

        expect(selectOwnedDependentIDs(profile, records)).toEqual(["child-a"]);
        expect(selectOwnedDependentIDs({}, records)).toEqual([]);
    });

    test("visible clients skip deleted records", () => {
        const profile = {clients: {"child-a": link, deleted: link}};

        expect(selectVisibleClientIDs(profile, records)).toEqual(["child-a"]);
        expect(selectVisibleClientIDs({}, records)).toEqual([]);
    });

    test("in-care IDs need both an existing record and a current client link", () => {
        const profile = {
            clients: {"child-a": link},
            currentlyInCare: {"child-a": true, "child-b": true, deleted: true},
        };

        expect(selectInCareIDs(profile, records)).toEqual(["child-a"]);
    });
});

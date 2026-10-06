import {describe, expect, test} from "vitest";
import {selectClientLinks, selectInCareIDs, selectVisibleClientLinks} from "../features/care/model/selectors";
import {selectOwnedDependentIDs} from "../features/dependents/model/selectors";
import {toList} from "../utils/list";

const link = (id, permissions = ["emergency"]) => ({id, permissions, relationship: "Babysitter"});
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
    test("owned IDs skip deleted records and accept keyed lists", () => {
        const profile = {dependents: {0: "child-a", 4: "deleted"}};

        expect(selectOwnedDependentIDs(profile, records)).toEqual(["child-a"]);
        expect(selectOwnedDependentIDs(profile, null)).toEqual([]);
        expect(selectOwnedDependentIDs(undefined, records)).toEqual([]);
    });

    test("visible client links skip deleted records", () => {
        const profile = {clients: [link("child-a"), link("deleted")]};

        expect(selectClientLinks(profile)).toEqual([link("child-a"), link("deleted")]);
        expect(selectVisibleClientLinks(profile, records)).toEqual([link("child-a")]);
    });

    test("in-care IDs need both an existing record and a current client link", () => {
        const profile = {
            clients: {2: link("child-a")},
            currentlyInCare: {0: "child-a", 1: "child-b", 2: "deleted"},
        };

        expect(selectInCareIDs(profile, records)).toEqual(["child-a"]);
    });
});

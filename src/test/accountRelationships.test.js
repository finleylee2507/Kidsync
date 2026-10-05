import {describe, expect, test} from "vitest";
import {findClientPermissions, selectClientLinks, selectInCareIDs, selectVisibleClientLinks, toCareViewer} from "../features/care/model/selectors";
import {selectCaretakerLinks} from "../features/sharing/model/selectors";
import {selectOwnedDependentIDs} from "../features/dependents/model/selectors";
import {selectProfile} from "../features/account/model/selectors";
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
    test("selectProfile waits for both the user and the users table", () => {
        expect(selectProfile(undefined, {u: {}})).toBeUndefined();
        expect(selectProfile({uid: "u"}, null)).toBeUndefined();
        expect(selectProfile({uid: "u"}, {u: {id: "u"}})).toEqual({id: "u"});
    });

    test("owned IDs skip deleted records and accept keyed lists", () => {
        const profile = {dependents: {0: "child-a", 4: "deleted"}};

        expect(selectOwnedDependentIDs(profile, records)).toEqual(["child-a"]);
        expect(selectOwnedDependentIDs(profile, null)).toEqual([]);
        expect(selectOwnedDependentIDs(undefined, records)).toEqual([]);
    });

    test("client links drop null holes and, when visible, deleted records", () => {
        const profile = {clients: [link("child-a"), null, link("deleted")]};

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

    test("missing permissions mean no access", () => {
        expect(findClientPermissions([link("child-a", ["basic"])], "child-a")).toEqual(["basic"]);
        expect(findClientPermissions([link("child-a")], "child-b")).toBeUndefined();
    });

    test("toCareViewer normalizes lists without dropping other fields", () => {
        const viewer = toCareViewer({id: "u", clients: {1: link("child-a")}, currentlyInCare: undefined});

        expect(viewer).toEqual({id: "u", clients: [link("child-a")], currentlyInCare: []});
    });

    test("caretaker links skip users that no longer exist and accept keyed lists", () => {
        const dependent = {caretakers: {0: link("sitter"), 2: link("ghost"), 3: null}};

        expect(selectCaretakerLinks(dependent, {sitter: {}})).toEqual([link("sitter")]);
        expect(selectCaretakerLinks({}, {sitter: {}})).toEqual([]);
    });
});

describe("list selectors skip unrecognizable records", () => {
    const mixed = {
        "child-a": named("child-a"),
        "no-basic": {id: "no-basic"},
        "unnamed": {id: "unnamed", basic: {}},
        "wrong-key": named("other-id"),
    };
    const ids = ["child-a", "no-basic", "unnamed", "wrong-key"];

    test("owned IDs keep only named records stored under their own ID", () => {
        expect(selectOwnedDependentIDs({dependents: ids}, mixed)).toEqual(["child-a"]);
    });

    test("visible client links and in-care IDs apply the same check", () => {
        const profile = {clients: ids.map((id) => link(id)), currentlyInCare: ids};

        expect(selectVisibleClientLinks(profile, mixed)).toEqual([link("child-a")]);
        expect(selectInCareIDs(profile, mixed)).toEqual(["child-a"]);
    });
});

import {describe, expect, test} from "vitest";
import {buildSharedRecord, sharedPaths} from "../sharedRecord";
import {dependent} from "../../../../tests/fixtures";

const link = (...sections) => ({
    relationship: "babysitter",
    permissions: Object.fromEntries(sections.map((section) => [section, true])),
});

// What Firebase returns for each path: a part of the child, or null when it's refused.
const answers = (paths, record = dependent) => Object.fromEntries(paths.map((path) => {
    const parts = path.split("/").slice(3);
    return [path, parts.reduce((value, part) => value?.[part], record) ?? null];
}));

describe("a caretaker's copy of a child", () => {
    test("holds only what is shared", () => {
        const shared = link("emergency");
        const record = buildSharedRecord("child-id", shared, answers(sharedPaths("child-id", shared)));

        expect(record).toEqual({
            id: "child-id",
            creator: dependent.creator,
            visibleSections: ["emergency"],
            basic: {firstName: "Sam", lastName: "Demo", profilePic: "N/A"},
            emergency: dependent.emergency,
        });
    });

    test("leaves out a section the parent just turned off", () => {
        const shared = link("emergency", "education");
        const values = {...answers(sharedPaths("child-id", shared)), "/dependents/child-id/education": null};

        expect(buildSharedRecord("child-id", shared, values).visibleSections).toEqual(["emergency"]);
    });
});

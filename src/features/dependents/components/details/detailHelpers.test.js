import {describe, expect, test} from "vitest";
import {formatBirthday, formatReminderSchedule, isUploadedFile, toDisplayList} from "./detailFormatting";
import {canShowEmergency, emptyAccessMessage, hasVisibleInformation, normalizePermissions} from "../../../sharing/model/permissions";

describe("detail formatting", () => {
    test("reads arrays, keyed objects and dropped lists", () => {
        expect(toDisplayList(["a"])).toEqual(["a"]);
        expect(toDisplayList({k1: "a", k2: "b"})).toEqual(["a", "b"]);
        expect(toDisplayList(undefined)).toEqual([]);
        expect(toDisplayList("N/A")).toEqual([]);
    });

    test("keeps the N/A birthday placeholder", () => {
        expect(formatBirthday("N/A")).toBe("N/A");
    });

    test("formats recurring schedules with keyed weekdays", () => {
        expect(formatReminderSchedule({scheduleType: "recurring", weekdays: {a: "Tue", b: "Thu"}}))
            .toBe("Weekly on Tue, Thu");
    });

    test("only treats stored file objects as uploads", () => {
        expect(isUploadedFile({fileName: "a.pdf", fileLink: "https://files.example.test/a.pdf"})).toBe(true);
        expect(isUploadedFile("N/A")).toBe(false);
        expect(isUploadedFile(undefined)).toBe(false);
    });
});

describe("caretaker access", () => {
    test("missing or malformed permissions grant nothing", () => {
        expect(normalizePermissions(undefined)).toEqual([]);
        expect(normalizePermissions(null)).toEqual([]);
        expect(normalizePermissions({0: "basic"})).toEqual(["basic"]);
        expect(normalizePermissions({0: "unknown"})).toEqual([]);
    });

    test("emergency counts only after the emergency action", () => {
        expect(hasVisibleInformation(["emergency"], false)).toBe(false);
        expect(hasVisibleInformation(["emergency"], true)).toBe(true);
        expect(canShowEmergency(["basic"], true)).toBe(false);
        expect(emptyAccessMessage(["emergency"], false)).toMatch(/Emergency info/);
        expect(emptyAccessMessage([], false)).toMatch(/No profile information/);
    });

    test("ignores unknown permission names", () => {
        expect(hasVisibleInformation(["admin"], true)).toBe(false);
    });
});

import {describe, expect, test} from "vitest";
import {convertTo12HourFormat} from "../time";

describe("care-information time display", () => {
    test.each([undefined, null, "", "N/A", "invalid", "24:00", "12:60", "9:5"])(
        "shows a safe placeholder for missing or invalid time %s", (value) => {
            expect(convertTo12HourFormat(value)).toBe("Not set");
        }
    );

    test.each([
        ["00:00", "12:00 AM"],
        ["09:05", "9:05 AM"],
        ["12:00", "12:00 PM"],
        ["13:30", "1:30 PM"],
        ["23:59", "11:59 PM"],
    ])("formats %s as %s", (value, expected) => {
        expect(convertTo12HourFormat(value)).toBe(expected);
    });
});

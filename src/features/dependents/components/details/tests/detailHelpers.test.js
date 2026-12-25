import {describe, expect, test} from "vitest";
import {formatReminderSchedule} from "../detailFormatting";

describe("detail formatting", () => {
    test("formats recurring schedules as a weekday list", () => {
        expect(formatReminderSchedule({scheduleType: "recurring", weekdays: ["Tue", "Thu"]}))
            .toBe("Weekly on Tue, Thu");
    });
});

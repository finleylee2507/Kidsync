import {describe, expect, test} from "vitest";
import {createEmptyReminder, hasSchedule, validateReminders} from "../reminderRules";

const row = (schedule, extra = {}) => ({time: "08:00", taskName: "Walk", schedule, ...extra});

describe("reminderRules", () => {
    test("createEmptyReminder returns a fresh blank row each time", () => {
        expect(createEmptyReminder()).toEqual({
            time: "", taskName: "", schedule: {scheduleType: "", eventDate: null, weekdays: []},
        });
        expect(createEmptyReminder()).not.toBe(createEmptyReminder());
    });

    test("validateReminders returns exact messages keyed by form path", () => {
        const errors = validateReminders([
            {...createEmptyReminder()},
            row({scheduleType: "recurring", weekdays: [], eventDate: null}),
            row({scheduleType: "oneTime", weekdays: [], eventDate: null}),
            row({scheduleType: "recurring", weekdays: ["Monday"], eventDate: null}),
        ]);

        expect(errors).toEqual({
            "reminders.0.time": "Time is required",
            "reminders.0.taskName": "Task name is required",
            "reminders.0.schedule.scheduleType": "Schedule type is required",
            "reminders.1.schedule.weekdays": "Please select at least one weekday",
            "reminders.2.schedule.eventDate": "Event date is required",
        });
    });

    test("hasSchedule is true once a weekday or date is picked", () => {
        const empty = {scheduleType: "", weekdays: [], eventDate: null};
        const weekly = {scheduleType: "recurring", weekdays: ["Monday"], eventDate: null};
        const dated = {scheduleType: "oneTime", weekdays: [], eventDate: new Date()};

        expect([hasSchedule(empty), hasSchedule(weekly), hasSchedule(dated)]).toEqual([false, true, true]);
    });
});

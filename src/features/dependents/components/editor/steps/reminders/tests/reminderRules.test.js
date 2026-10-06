import {describe, expect, test} from "vitest";
import {
    createEmptyReminder,
    hasSchedule,
    isScheduleButtonFilled,
    rowsNeedingSchedule,
    validateReminders,
} from "../reminderRules";

const row = (schedule, extra = {}) => ({time: "08:00", taskName: "Walk", schedule, ...extra});

describe("reminderRules", () => {
    test("createEmptyReminder returns a fresh blank row each time", () => {
        expect(createEmptyReminder()).toEqual({
            time: null, taskName: "", schedule: {scheduleType: "", eventDate: null, weekdays: []},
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
            "reminders.0.time": {message: "Time is required", index: 0},
            "reminders.0.taskName": {message: "Task name is required", index: 0},
            "reminders.0.schedule.scheduleType": {message: "Schedule type is required", index: 0},
            "reminders.1.schedule.weekdays": {message: "Please select at least one weekday", index: 1},
            "reminders.2.schedule.eventDate": {message: "Event date is required", index: 2},
        });
    });

    test("rowsNeedingSchedule picks only rows with schedule errors, once each", () => {
        const errors = validateReminders([
            {...createEmptyReminder()},
            row({scheduleType: "recurring", weekdays: ["Friday"], eventDate: null}, {taskName: ""}),
            row({scheduleType: "oneTime", weekdays: [], eventDate: null}),
        ]);

        expect(rowsNeedingSchedule(errors)).toEqual([0, 2]);
    });

    test("trigger state: Add vs Edit text and light vs filled button", () => {
        const empty = {scheduleType: "", weekdays: [], eventDate: null};
        const weekly = {scheduleType: "recurring", weekdays: ["Monday"], eventDate: null};
        const dated = {scheduleType: "oneTime", weekdays: [], eventDate: new Date()};

        expect([hasSchedule(empty), hasSchedule(weekly), hasSchedule(dated)]).toEqual([false, true, true]);
        expect([isScheduleButtonFilled(empty), isScheduleButtonFilled(weekly), isScheduleButtonFilled(dated)])
            .toEqual([false, true, true]);
        expect(isScheduleButtonFilled({scheduleType: "recurring", weekdays: [], eventDate: new Date()})).toBe(false);
    });
});

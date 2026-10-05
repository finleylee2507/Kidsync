// Pure reminder-row helpers shared by the reminder step components.

export const SCHEDULE_MESSAGES = {
    typeRequired: "Schedule type is required",
    weekdayRequired: "Please select at least one weekday",
    dateRequired: "Event date is required",
};

const SCHEDULE_ERROR_TEXT = Object.values(SCHEDULE_MESSAGES);

// A brand-new, empty reminder row.
export const createEmptyReminder = () => ({
    time: null,
    taskName: "",
    schedule: {scheduleType: "", eventDate: null, weekdays: []},
});

// True when the row has picked weekdays or a date (drives "Add" vs "Edit Schedule").
export const hasSchedule = (schedule) => {
    return schedule.weekdays.length > 0 || Boolean(schedule.eventDate);
};

// The trigger button looks "filled" once a matching schedule has been picked.
export const isScheduleButtonFilled = (schedule) => {
    const isEmpty = schedule.weekdays.length === 0
        && (schedule.scheduleType !== "oneTime" || !schedule.eventDate);

    return !isEmpty;
};

// Field errors keyed by Mantine form path, e.g. {"reminders.0.time": {message, index}}.
export const validateReminders = (reminders) => {
    const errors = {};

    reminders.forEach((reminder, index) => {
        const path = `reminders.${index}`;
        const {schedule} = reminder;

        if (!reminder.time) {
            errors[`${path}.time`] = {message: "Time is required", index};
        }

        if (!reminder.taskName) {
            errors[`${path}.taskName`] = {message: "Task name is required", index};
        }

        if (!schedule.scheduleType) {
            errors[`${path}.schedule.scheduleType`] = {message: SCHEDULE_MESSAGES.typeRequired, index};
        } else if (schedule.scheduleType === "recurring" && schedule.weekdays.length === 0) {
            errors[`${path}.schedule.weekdays`] = {message: SCHEDULE_MESSAGES.weekdayRequired, index};
        } else if (schedule.scheduleType === "oneTime" && !schedule.eventDate) {
            errors[`${path}.schedule.eventDate`] = {message: SCHEDULE_MESSAGES.dateRequired, index};
        }
    });

    return errors;
};

// Row indexes whose schedule editor must open so the user can see the schedule error.
export const rowsNeedingSchedule = (errors) => {
    const indexes = Object.values(errors)
        .filter((error) => SCHEDULE_ERROR_TEXT.includes(error.message))
        .map((error) => error.index);

    return [...new Set(indexes)];
};

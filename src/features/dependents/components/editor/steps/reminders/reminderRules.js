export const createEmptyReminder = () => ({
    time: "",
    taskName: "",
    schedule: {scheduleType: "", eventDate: null, weekdays: []},
});

export const hasSchedule = (schedule) => {
    return schedule.weekdays.length > 0 || Boolean(schedule.eventDate);
};

// Errors are keyed by form path, e.g. {"reminders.0.time": "Time is required"}.
export const validateReminders = (reminders) => {
    const errors = {};

    reminders.forEach((reminder, index) => {
        const path = `reminders.${index}`;
        const {schedule} = reminder;

        if (!reminder.time) {
            errors[`${path}.time`] = "Time is required";
        }

        if (!reminder.taskName) {
            errors[`${path}.taskName`] = "Task name is required";
        }

        if (!schedule.scheduleType) {
            errors[`${path}.schedule.scheduleType`] = "Schedule type is required";
        } else if (schedule.scheduleType === "recurring" && schedule.weekdays.length === 0) {
            errors[`${path}.schedule.weekdays`] = "Please select at least one weekday";
        } else if (schedule.scheduleType === "oneTime" && !schedule.eventDate) {
            errors[`${path}.schedule.eventDate`] = "Event date is required";
        }
    });

    return errors;
};

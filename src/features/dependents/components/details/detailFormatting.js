export const formatBirthday = (birthday) => {
    return new Date(birthday).toLocaleDateString();
};

export const formatReminderSchedule = (schedule) => {
    if (schedule.scheduleType === "recurring") {
        return `Weekly on ${schedule.weekdays.join(", ")}`;
    }

    return new Date(schedule.eventDate).toLocaleDateString();
};

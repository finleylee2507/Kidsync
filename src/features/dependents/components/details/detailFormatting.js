// Pure display helpers shared by owner and caretaker detail views.

// Firebase drops empty arrays and may return keyed objects for lists.
export const toDisplayList = (value) => {
    if (Array.isArray(value)) {
        return value;
    }

    if (value && typeof value === "object") {
        return Object.values(value);
    }

    return [];
};

// Read one stored field, tolerating a missing section object.
export const readField = (record, section, key) => {
    return record?.[section]?.[key];
};

// Birthdays are stored as ISO strings or the "N/A" placeholder.
export const formatBirthday = (birthday) => {
    if (birthday === "N/A") {
        return "N/A";
    }

    return new Date(birthday).toLocaleDateString();
};

export const formatFullName = (basic) => {
    return `${basic?.firstName} ${basic?.lastName}`;
};

// Recurring reminders list weekdays; one-time reminders show their date.
export const formatReminderSchedule = (schedule) => {
    if (schedule?.scheduleType === "recurring") {
        return `Weekly on ${toDisplayList(schedule.weekdays).join(", ")}`;
    }

    return new Date(schedule?.eventDate).toLocaleDateString();
};

// An uploaded document is stored as {fileName, fileLink}; otherwise "N/A".
export const isUploadedFile = (file) => {
    return Boolean(file) && typeof file === "object" && Boolean(file.fileLink);
};

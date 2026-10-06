import {toList} from "../../../../utils/list";

// Pure display helpers shared by owner and caretaker detail views.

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
        return `Weekly on ${toList(schedule.weekdays).join(", ")}`;
    }

    return new Date(schedule?.eventDate).toLocaleDateString();
};

// An uploaded document is stored as {fileName, fileLink}; otherwise "N/A".
export const isUploadedFile = (file) => {
    return Boolean(file) && typeof file === "object" && Boolean(file.fileLink);
};

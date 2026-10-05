// Pure conversions between a stored dependent record and the wizard's step form state.
// The stored schema is unchanged: blank optional values are saved as "N/A", dates as UTC strings,
// and medications/allergies live in generalCare.

export const NOT_AVAILABLE = "N/A";

export const DOCUMENT_FIELDS = ["immunizationFile", "insuranceCard", "esaDocuments", "fsaDocuments"];

// Fresh empty state for every wizard step (a new object each call).
export const createEmptyForms = () => ({
    basic: {
        firstName: "",
        lastName: "",
        birthday: "",
        relationship: "",
        preferredPronouns: "",
        sex: "",
        address: "",
        phoneNumber: "",
        profilePic: null,
    },
    emergency: {
        emergencyContactName: "",
        emergencyContactPhone: "",
        emergencyContactRelationship: "",
    },
    education: {
        schoolName: "",
        teacherName: "",
        grade: "",
        startTime: "",
        endTime: "",
        busNumber: "",
        busTime: "",
    },
    generalCare: {
        routineNotes: "",
        extracurriculars: "",
        bedTime: "",
        medicationSchedule: "",
        allergies: "",
        currentMedications: "",
    },
    documents: {
        immunizationFile: null,
        insuranceCard: null,
        esaDocuments: null,
        fsaDocuments: null,
    },
    reminders: {reminders: []},
});

// True only for an uploaded file reference written by a previous save.
export const isStoredFile = (value) => {
    return Boolean(value && typeof value === "object" && value.fileLink);
};

// RTDB drops empty arrays and may return arrays as keyed objects.
const toList = (value) => {
    if (!value || value === NOT_AVAILABLE || typeof value !== "object") {
        return [];
    }

    return Object.values(value).filter(Boolean);
};

const inputValue = (value) => {
    return value === NOT_AVAILABLE || value === undefined || value === null ? "" : value;
};

const toDateOrEmpty = (value) => {
    const date = new Date(value);

    if (!value || value === NOT_AVAILABLE || Number.isNaN(date.getTime())) {
        return "";
    }

    return date;
};

const hydrateReminder = (reminder) => {
    const schedule = reminder.schedule ?? {};
    const eventDate = toDateOrEmpty(schedule.eventDate);

    return {
        ...reminder,
        schedule: {
            ...schedule,
            weekdays: Array.isArray(schedule.weekdays) ? schedule.weekdays : toList(schedule.weekdays),
            eventDate: eventDate === "" ? null : eventDate,
        },
    };
};

// Stored record -> prefilled step state. New-upload fields always start empty;
// previously stored files are shown from the record itself.
export const hydrateForms = (dependent) => {
    const empty = createEmptyForms();
    const basic = dependent?.basic ?? {};
    const education = dependent?.education ?? {};
    const generalCare = dependent?.generalCare ?? {};

    return {
        basic: {
            ...empty.basic,
            ...basic,
            birthday: toDateOrEmpty(basic.birthday),
            phoneNumber: inputValue(basic.phoneNumber),
            profilePic: null,
        },
        emergency: {...empty.emergency, ...(dependent?.emergency ?? {})},
        education: {
            ...empty.education,
            ...education,
            startTime: inputValue(education.startTime),
            endTime: inputValue(education.endTime),
            busTime: inputValue(education.busTime),
        },
        generalCare: {
            ...empty.generalCare,
            ...generalCare,
            bedTime: inputValue(generalCare.bedTime),
        },
        documents: empty.documents,
        reminders: {reminders: toList(dependent?.reminders).map(hydrateReminder)},
    };
};

// Trimmed text, or "N/A" when blank.
const textOrNA = (value) => {
    return typeof value === "string" && value.trim() ? value : NOT_AVAILABLE;
};

// Any non-empty value (times, phone), or "N/A".
const valueOrNA = (value) => {
    return value ? value : NOT_AVAILABLE;
};

// Reminder form rows -> stored list, or "N/A" when there are none.
export const serializeReminders = (reminders) => {
    if (!reminders || reminders.length === 0) {
        return NOT_AVAILABLE;
    }

    return reminders.map((item) => {
        const eventDate = item.schedule.eventDate ? item.schedule.eventDate.toUTCString() : NOT_AVAILABLE;
        const weekdays = item.schedule.weekdays.length === 0 ? NOT_AVAILABLE : item.schedule.weekdays;

        return {
            ...item,
            schedule: {...item.schedule, eventDate, weekdays},
        };
    });
};

// A new upload wins; otherwise keep the previously stored file; otherwise "N/A".
const pickFile = (uploaded, previous) => {
    if (uploaded) {
        return uploaded;
    }

    return isStoredFile(previous) ? previous : NOT_AVAILABLE;
};

// Step state + upload results -> record for addNewDependent/updateDependent.
// Care/access links (caretakers) are deliberately absent so an update() never overwrites them.
export const buildDependentRecord = ({forms, id, creatorId, uploads = {}, previous = null}) => {
    const {basic, emergency, education, generalCare} = forms;
    const uploadedDocuments = uploads.documents ?? {};
    const documents = {};

    for (const field of DOCUMENT_FIELDS) {
        documents[field] = pickFile(uploadedDocuments[field], previous?.documents?.[field]);
    }

    return {
        id,
        creator: creatorId,
        basic: {
            firstName: basic.firstName,
            lastName: basic.lastName,
            birthday: basic.birthday ? basic.birthday.toUTCString() : NOT_AVAILABLE,
            relationship: textOrNA(basic.relationship),
            preferredPronouns: textOrNA(basic.preferredPronouns),
            sex: basic.sex,
            address: textOrNA(basic.address),
            phoneNumber: valueOrNA(basic.phoneNumber),
            profilePic: pickFile(uploads.profilePic, previous?.basic?.profilePic),
        },
        emergency: {
            emergencyContactName: emergency.emergencyContactName,
            emergencyContactPhone: emergency.emergencyContactPhone,
            emergencyContactRelationship: emergency.emergencyContactRelationship,
        },
        education: {
            schoolName: education.schoolName,
            teacherName: education.teacherName,
            grade: education.grade,
            startTime: valueOrNA(education.startTime),
            endTime: valueOrNA(education.endTime),
            busNumber: textOrNA(education.busNumber),
            busTime: valueOrNA(education.busTime),
        },
        generalCare: {
            routineNotes: textOrNA(generalCare.routineNotes),
            extracurriculars: textOrNA(generalCare.extracurriculars),
            bedTime: valueOrNA(generalCare.bedTime),
            currentMedications: textOrNA(generalCare.currentMedications),
            medicationSchedule: textOrNA(generalCare.medicationSchedule),
            allergies: textOrNA(generalCare.allergies),
        },
        documents,
        reminders: serializeReminders(forms.reminders.reminders),
    };
};

// Owner's dependent links (missing, array or keyed object) plus the new ID, without duplicates.
export const appendDependentId = (existing, id) => {
    const ids = toList(existing);

    if (ids.includes(id)) {
        return ids;
    }

    return [...ids, id];
};

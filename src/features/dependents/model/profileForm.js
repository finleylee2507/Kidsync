import {toList} from "../../../utils/list";

// Converts between a saved dependent record and the editor's form state.
// Blank optional fields are saved as "N/A" and dates as UTC strings.

export const DOCUMENTS = [
    {field: "immunizationFile", label: "Immunization Records"},
    {field: "insuranceCard", label: "Insurance Card"},
    {field: "esaDocuments", label: "ESA Documents"},
    {field: "fsaDocuments", label: "FSA Documents"},
];

export const createEmptyForms = () => ({
    basic: {
        firstName: "",
        lastName: "",
        birthday: null,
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

export const isStoredFile = (value) => {
    return Boolean(value?.fileLink);
};

const blankIfNA = (value) => {
    return value === "N/A" ? "" : value;
};

const toReminderRow = (reminder) => {
    const {weekdays, eventDate} = reminder.schedule;

    return {
        ...reminder,
        schedule: {
            ...reminder.schedule,
            weekdays: toList(weekdays),
            eventDate: eventDate === "N/A" ? null : new Date(eventDate),
        },
    };
};

export const hydrateForms = (dependent) => {
    const {basic, emergency, education, generalCare, reminders} = dependent;

    return {
        basic: {
            ...basic,
            birthday: new Date(basic.birthday),
            phoneNumber: blankIfNA(basic.phoneNumber),
            profilePic: null,
        },
        emergency: {...emergency},
        education: {
            ...education,
            startTime: blankIfNA(education.startTime),
            endTime: blankIfNA(education.endTime),
            busTime: blankIfNA(education.busTime),
        },
        generalCare: {
            ...generalCare,
            bedTime: blankIfNA(generalCare.bedTime),
        },
        documents: createEmptyForms().documents,
        reminders: {reminders: toList(reminders).map(toReminderRow)},
    };
};

const textOrNA = (value) => {
    return value.trim() ? value : "N/A";
};

const valueOrNA = (value) => {
    return value ? value : "N/A";
};

export const serializeReminders = (reminders) => {
    if (reminders.length === 0) {
        return "N/A";
    }

    return reminders.map((item) => {
        const eventDate = item.schedule.eventDate ? item.schedule.eventDate.toUTCString() : "N/A";
        const weekdays = item.schedule.weekdays.length === 0 ? "N/A" : item.schedule.weekdays;

        return {
            ...item,
            schedule: {...item.schedule, eventDate, weekdays},
        };
    });
};

const pickFile = (uploaded, saved) => {
    if (uploaded) {
        return uploaded;
    }

    return isStoredFile(saved) ? saved : "N/A";
};

// Leaves out `caretakers` so an update doesn't wipe the sharing info.
export const buildDependentRecord = ({forms, id, creatorId, uploads, previous}) => {
    const {basic, emergency, education, generalCare} = forms;
    const documents = {};

    for (const {field} of DOCUMENTS) {
        documents[field] = pickFile(uploads.documents[field], previous?.documents[field]);
    }

    return {
        id,
        creator: creatorId,
        basic: {
            firstName: basic.firstName,
            lastName: basic.lastName,
            birthday: basic.birthday.toUTCString(),
            relationship: textOrNA(basic.relationship),
            preferredPronouns: textOrNA(basic.preferredPronouns),
            sex: basic.sex,
            address: textOrNA(basic.address),
            phoneNumber: valueOrNA(basic.phoneNumber),
            profilePic: pickFile(uploads.profilePic, previous?.basic.profilePic),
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

// A retried save can already have the new id in the owner's list.
export const appendDependentId = (existing, id) => {
    const ids = toList(existing);

    if (ids.includes(id)) {
        return ids;
    }

    return [...ids, id];
};

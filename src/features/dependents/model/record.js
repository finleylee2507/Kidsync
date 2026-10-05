// One shape contract for dependent records, shared by lists and durable routes.
// This is UI readiness only; Firebase rules must enforce data access.
//
// Recognizable: an object with a string id and a basic section with a name.
// Lists show recognizable records. Routes open them through normalizeDependentRecord,
// which fills missing optional sections with the placeholders the wizard stores, so an
// owner can open and edit an incomplete record to repair it.
// Present-but-malformed data (a section that is not an object, broken reminders) is
// rejected rather than silently replaced.

const isObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);

const hasText = (value) => typeof value === "string" && value.trim() !== "";

const NA = "N/A";

// Missing keys get the value buildDependentRecord would store for a blank field.
const SECTION_DEFAULTS = {
    basic: {
        firstName: "",
        lastName: "",
        birthday: NA,
        relationship: NA,
        preferredPronouns: NA,
        sex: "",
        address: NA,
        phoneNumber: NA,
        profilePic: NA,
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
        startTime: NA,
        endTime: NA,
        busNumber: NA,
        busTime: NA,
    },
    generalCare: {
        routineNotes: NA,
        extracurriculars: NA,
        bedTime: NA,
        currentMedications: NA,
        medicationSchedule: NA,
        allergies: NA,
    },
    documents: {
        immunizationFile: NA,
        insuranceCard: NA,
        esaDocuments: NA,
        fsaDocuments: NA,
    },
};

// `id`, when given, must match the record's own id (its table key).
export const isRecognizableDependent = (record, id) => {
    if (!isObject(record) || !hasText(record.id) || !isObject(record.basic)) {
        return false;
    }
    if (id !== undefined && record.id !== id) {
        return false;
    }

    return hasText(record.basic.firstName) || hasText(record.basic.lastName);
};

// Section object with missing keys filled, the same object when nothing is missing,
// or null when the stored value is present but not an object.
const normalizeSection = (value, defaults) => {
    if (value === undefined || value === null) {
        return {...defaults};
    }
    if (!isObject(value)) {
        return null;
    }

    const missing = Object.keys(defaults).filter((key) => value[key] === undefined || value[key] === null);
    if (missing.length === 0) {
        return value;
    }

    const filled = {...value};
    missing.forEach((key) => {
        filled[key] = defaults[key];
    });

    return filled;
};

const isValidReminders = (reminders) => {
    if (!Array.isArray(reminders) && !isObject(reminders)) {
        return false;
    }

    return Object.values(reminders).every((reminder) => isObject(reminder) && isObject(reminder.schedule));
};

// Record safe for detail/edit views, or null. A complete record is returned as-is.
export const normalizeDependentRecord = (record) => {
    if (!isRecognizableDependent(record)) {
        return null;
    }

    const changes = {};

    for (const [section, defaults] of Object.entries(SECTION_DEFAULTS)) {
        const normalized = normalizeSection(record[section], defaults);
        if (normalized === null) {
            return null;
        }
        if (normalized !== record[section]) {
            changes[section] = normalized;
        }
    }

    const reminders = record.reminders;
    if (reminders === undefined || reminders === null) {
        changes.reminders = NA;
    } else if (reminders !== NA && !isValidReminders(reminders)) {
        return null;
    }

    return Object.keys(changes).length === 0 ? record : {...record, ...changes};
};

export const isDependentRecord = (record) => normalizeDependentRecord(record) !== null;

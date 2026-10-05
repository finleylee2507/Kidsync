import {convertTo12HourFormat} from "../../../../utils/time";
import {formatBirthday, formatFullName, readField} from "./detailFormatting";

// Field-based sections. Each field reads and formats one stored value.
// `padded: false` keeps the original markup for values shown without a leading space.
const textField = (label, section, key) => {
    return {label, getValue: (record) => readField(record, section, key)};
};

const timeField = (label, section, key, padded = true) => {
    return {
        label,
        padded,
        getValue: (record) => convertTo12HourFormat(readField(record, section, key)),
    };
};

export const EMERGENCY_FIELDS = [
    textField("Emergency Contact Name", "emergency", "emergencyContactName"),
    textField("Emergency Contact Phone", "emergency", "emergencyContactPhone"),
    textField("Emergency Contact Relationship", "emergency", "emergencyContactRelationship"),
];

export const BASIC_FIELDS = [
    {label: "Name", getValue: (record) => formatFullName(record?.basic)},
    {label: "Birthday", getValue: (record) => formatBirthday(readField(record, "basic", "birthday"))},
    textField("Relationship", "basic", "relationship"),
    textField("Preferred Pronouns", "basic", "preferredPronouns"),
    textField("Sex", "basic", "sex"),
    textField("Address", "basic", "address"),
    textField("Phone Number", "basic", "phoneNumber"),
];

export const EDUCATION_FIELDS = [
    textField("School Name", "education", "schoolName"),
    textField("Teacher Name", "education", "teacherName"),
    textField("Grade", "education", "grade"),
    timeField("Start Time", "education", "startTime"),
    timeField("End Time", "education", "endTime"),
    textField("Bus Number", "education", "busNumber"),
    timeField("Bus Time", "education", "busTime"),
];

export const GENERAL_CARE_FIELDS = [
    textField("Routine Notes", "generalCare", "routineNotes"),
    textField("Extracurriculars", "generalCare", "extracurriculars"),
    textField("Allergies", "generalCare", "allergies"),
    textField("Current Medications", "generalCare", "currentMedications"),
    timeField("Bed Time", "generalCare", "bedTime", false),
    textField("Medication Schedule", "generalCare", "medicationSchedule"),
];

// Stored document keys and their display labels, in display order.
export const DOCUMENT_FIELDS = [
    {label: "Immunization File", key: "immunizationFile"},
    {label: "Insurance Card", key: "insuranceCard"},
    {label: "ESA Documents", key: "esaDocuments"},
    {label: "FSA Documents", key: "fsaDocuments"},
];

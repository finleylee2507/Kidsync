import {paths} from "../routes/paths";

// The sample family people meet when they explore Kidsync without an account.
// It's the same family as in the demo video. The portraits are in public/demo/.

export const DEMO_PEOPLE = {
    parent: {
        emailName: "maya",
        displayName: "Maya Torres",
        phoneNumber: "15550101000",
        displayedPhoneNumber: "+1 (555) 010-1000",
        profilePic: "/demo/maya.svg",
    },
    caretaker: {
        emailName: "sam",
        displayName: "Sam Park",
        phoneNumber: "15550101001",
        displayedPhoneNumber: "+1 (555) 010-1001",
        profilePic: "/demo/sam.svg",
    },
};

// Where each person starts: the page that shows Leo.
export const DEMO_PAGES = {parent: paths.dependents, caretaker: paths.clients};

const MAYAS_CONTACT = {
    emergencyContactName: DEMO_PEOPLE.parent.displayName,
    emergencyContactPhone: DEMO_PEOPLE.parent.displayedPhoneNumber,
    emergencyContactRelationship: "Mother",
};

const NO_DOCUMENTS = {immunizationFile: "N/A", insuranceCard: "N/A", esaDocuments: "N/A", fsaDocuments: "N/A"};

export const LEO = {
    basic: {
        firstName: "Leo",
        lastName: "Torres",
        birthday: "Sun, 12 Apr 2020 00:00:00 GMT",
        relationship: "Son",
        preferredPronouns: "he/him",
        sex: "male",
        address: "12 Maple Street, Springfield",
        phoneNumber: "N/A",
        profilePic: {fileName: "leo.svg", fileLink: "/demo/leo.svg"},
    },
    emergency: MAYAS_CONTACT,
    education: {
        schoolName: "Maple Elementary",
        teacherName: "Ms. Alvarez",
        grade: 1,
        startTime: "08:15",
        endTime: "14:45",
        busNumber: "42",
        busTime: "07:40",
    },
    generalCare: {
        routineNotes: "Snack at 3:30, then homework before any screen time. Likes one story before bed.",
        extracurriculars: "Soccer on Tuesdays and Thursdays",
        bedTime: "20:00",
        medicationSchedule: "Inhaler before soccer",
        allergies: "Peanuts, bee stings",
        currentMedications: "Albuterol inhaler (as needed)",
    },
    documents: NO_DOCUMENTS,
    reminders: [{
        taskName: "Soccer practice",
        time: "16:00",
        schedule: {scheduleType: "recurring", eventDate: "N/A", weekdays: ["Tuesday", "Thursday"]},
    }],
};

export const MIA = {
    basic: {
        firstName: "Mia",
        lastName: "Torres",
        birthday: "Thu, 03 Aug 2023 00:00:00 GMT",
        relationship: "Daughter",
        preferredPronouns: "she/her",
        sex: "female",
        address: "12 Maple Street, Springfield",
        phoneNumber: "N/A",
        profilePic: {fileName: "mia.svg", fileLink: "/demo/mia.svg"},
    },
    emergency: MAYAS_CONTACT,
    education: {
        schoolName: "N/A",
        teacherName: "N/A",
        grade: "N/A",
        startTime: "N/A",
        endTime: "N/A",
        busNumber: "N/A",
        busTime: "N/A",
    },
    generalCare: {
        routineNotes: "Nap at 1:00 with the blue blanket.",
        extracurriculars: "N/A",
        bedTime: "19:00",
        medicationSchedule: "N/A",
        allergies: "N/A",
        currentMedications: "N/A",
    },
    documents: NO_DOCUMENTS,
    reminders: "N/A",
};

// Leo's school details stay hidden, so visitors can share them as Maya and see them appear as Sam.
export const SAMS_ACCESS = {
    relationship: "babysitter",
    permissions: {emergency: true, basic: true, generalCare: true, reminders: true},
};

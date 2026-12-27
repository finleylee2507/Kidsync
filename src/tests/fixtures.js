// Fictional records only. Missing optional fields mirror a new caretaker account.
export const owner = {
    id: "owner-id",
    displayName: "Alex Demo",
    email: "alex@example.test",
    phoneNumber: "15550101000",
    displayedPhoneNumber: "+1 (555) 010-1000",
    profilePic: "N/A",
    isThirdParty: false,
    isProfileCompleted: true,
    dependents: {"child-id": true},
};

export const caretaker = {
    id: "caretaker-id",
    displayName: "Jordan Demo",
    email: "jordan@example.test",
    phoneNumber: "15550101001",
    displayedPhoneNumber: "+1 (555) 010-1001",
    profilePic: "N/A",
    isThirdParty: false,
    isProfileCompleted: true,
    clients: {"child-id": {permissions: {emergency: true}, relationship: "Babysitter"}},
};

export const dependent = {
    id: "child-id",
    creator: owner.id,
    basic: {
        firstName: "Sam",
        lastName: "Demo",
        birthday: "2018-05-14T00:00:00.000Z",
        relationship: "Child",
        preferredPronouns: "they/them",
        sex: "female",
        address: "Fictional address",
        phoneNumber: "N/A",
        profilePic: "N/A",
    },
    emergency: {
        emergencyContactName: "Alex Demo",
        emergencyContactPhone: "+1 (555) 010-1000",
        emergencyContactRelationship: "Parent",
    },
    education: {
        schoolName: "Demo School",
        teacherName: "Demo Teacher",
        grade: 2,
        startTime: "N/A",
        endTime: "N/A",
        busNumber: "N/A",
        busTime: "N/A",
    },
    generalCare: {
        routineNotes: "Fictional sample record",
        extracurriculars: "Drawing",
        bedTime: "N/A",
        medicationSchedule: "N/A",
        allergies: "N/A",
        currentMedications: "N/A",
    },
    documents: {
        immunizationFile: "N/A",
        insuranceCard: "N/A",
        esaDocuments: "N/A",
        fsaDocuments: "N/A",
    },
    reminders: "N/A",
    caretakers: {[caretaker.id]: {permissions: {emergency: true}, relationship: "Babysitter"}},
};

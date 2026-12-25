import {describe, expect, test} from "vitest";
import {
    appendDependentId,
    buildDependentRecord,
    createEmptyForms,
    hydrateForms,
    isStoredFile,
    serializeReminders,
} from "../profileForm";
import {dependent} from "../../../../tests/fixtures";

const storedCard = {fileName: "card.png", fileLink: "https://files.example.test/card.png"};
const storedPhoto = {fileName: "sam.png", fileLink: "https://files.example.test/sam.png"};

const recurring = {
    taskName: "Brush teeth",
    time: "19:30",
    schedule: {scheduleType: "recurring", weekdays: ["Monday"], eventDate: "N/A"},
};

const oneTime = {
    taskName: "Dentist",
    time: "09:00",
    schedule: {scheduleType: "oneTime", weekdays: "N/A", eventDate: "Tue, 02 Jun 2026 00:00:00 GMT"},
};

describe("createEmptyForms", () => {
    test("returns fresh empty step state, including meds/allergies in general care", () => {
        const first = createEmptyForms();
        const second = createEmptyForms();

        expect(first).not.toBe(second);
        expect(first.basic.profilePic).toBeNull();
        expect(first.basic.birthday).toBeNull();
        expect(first.generalCare).toMatchObject({allergies: "", currentMedications: ""});
        expect(first.documents).toEqual({
            immunizationFile: null, insuranceCard: null, esaDocuments: null, fsaDocuments: null,
        });
        expect(first.reminders).toEqual({reminders: []});
    });
});

describe("hydrateForms", () => {
    test("turns stored N/A placeholders back into empty inputs", () => {
        const forms = hydrateForms(dependent);

        expect(forms.basic.firstName).toBe("Sam");
        expect(forms.basic.birthday).toEqual(new Date(dependent.basic.birthday));
        expect(forms.basic.phoneNumber).toBe("");
        expect(forms.basic.profilePic).toBeNull();
        expect(forms.education).toMatchObject({startTime: "", endTime: "", busTime: "", grade: 2});
        expect(forms.generalCare.bedTime).toBe("");
        expect(forms.generalCare).toMatchObject({allergies: "", currentMedications: ""});
        expect(forms.reminders).toEqual({reminders: []});
    });

    test("a child saved without optional details opens for editing with empty inputs", () => {
        const forms = createEmptyForms();
        forms.basic = {...forms.basic, firstName: "Sam", lastName: "Demo", birthday: new Date(), sex: "female"};
        const saved = buildDependentRecord({
            forms, id: "child-id", creatorId: "owner-id", uploads: {profilePic: null, documents: {}}, previous: null,
        });

        expect(saved.education).toMatchObject({schoolName: "N/A", teacherName: "N/A", grade: "N/A"});

        const {basic, education, generalCare} = hydrateForms(saved);
        expect(Object.values({...basic, ...education, ...generalCare})).not.toContain("N/A");
    });

    test("never prefills new uploads from stored file links", () => {
        const forms = hydrateForms({...dependent, documents: {...dependent.documents, insuranceCard: storedCard}});

        expect(Object.values(forms.documents)).toEqual([null, null, null, null]);
    });

    test("rebuilds reminder dates and weekdays, including keyed RTDB lists", () => {
        const forms = hydrateForms({...dependent, reminders: {a: recurring, b: oneTime}});
        const [first, second] = forms.reminders.reminders;

        expect(first.schedule).toEqual({scheduleType: "recurring", weekdays: ["Monday"], eventDate: null});
        expect(second.schedule.weekdays).toEqual([]);
        expect(second.schedule.eventDate).toEqual(new Date(oneTime.schedule.eventDate));
    });
});

describe("serializeReminders", () => {
    test("stores UTC strings and N/A for empty fields, or N/A for no reminders", () => {
        const eventDate = new Date(Date.UTC(2026, 5, 2));
        const stored = serializeReminders([
            {taskName: "Nap", time: "13:00", schedule: {scheduleType: "recurring", weekdays: ["Friday"], eventDate: null}},
            {taskName: "Trip", time: "08:00", schedule: {scheduleType: "oneTime", weekdays: [], eventDate}},
        ]);

        expect(stored[0].schedule).toEqual({scheduleType: "recurring", weekdays: ["Friday"], eventDate: "N/A"});
        expect(stored[1].schedule).toEqual({scheduleType: "oneTime", weekdays: "N/A", eventDate: eventDate.toUTCString()});
        expect(serializeReminders([])).toBe("N/A");
    });
});

describe("buildDependentRecord", () => {
    const filledForms = () => {
        const forms = hydrateForms(dependent);
        forms.basic.relationship = "  ";
        forms.basic.phoneNumber = "+1 (555) 020-1002";
        forms.generalCare = {
            ...forms.generalCare, allergies: "Peanuts", currentMedications: "", routineNotes: "",
        };

        return forms;
    };

    test("create: maps blanks to N/A, keeps UTC birthday, and uses upload results", () => {
        const record = buildDependentRecord({
            forms: filledForms(),
            id: "new-id",
            creatorId: "owner-id",
            uploads: {profilePic: storedPhoto, documents: {insuranceCard: storedCard}},
            previous: null,
        });

        expect(record.id).toBe("new-id");
        expect(record.creator).toBe("owner-id");
        expect(record.basic).toMatchObject({
            birthday: new Date(dependent.basic.birthday).toUTCString(),
            relationship: "N/A",
            phoneNumber: "+1 (555) 020-1002",
            profilePic: storedPhoto,
        });
        expect(record.emergency).toEqual(dependent.emergency);
        expect(record.education).toMatchObject({startTime: "N/A", busNumber: "N/A", schoolName: "Demo School"});
        expect(record.generalCare).toMatchObject({
            allergies: "Peanuts", currentMedications: "N/A", routineNotes: "N/A", bedTime: "N/A",
        });
        expect(record.documents).toEqual({
            immunizationFile: "N/A", insuranceCard: storedCard, esaDocuments: "N/A", fsaDocuments: "N/A",
        });
        expect(record.reminders).toBe("N/A");
    });

    test("edit: falls back to previously stored files and never carries care/access links", () => {
        const previous = {
            ...dependent,
            basic: {...dependent.basic, profilePic: storedPhoto},
            documents: {...dependent.documents, insuranceCard: storedCard},
        };
        const record = buildDependentRecord({
            forms: filledForms(),
            id: "child-id",
            creatorId: "owner-id",
            uploads: {profilePic: null, documents: {}},
            previous,
        });

        expect(record.basic.profilePic).toEqual(storedPhoto);
        expect(record.documents.insuranceCard).toEqual(storedCard);
        expect(record.documents.immunizationFile).toBe("N/A");
        expect(record).not.toHaveProperty("caretakers");
    });

    test("edit: a new upload replaces the stored file", () => {
        const newCard = {fileName: "new.png", fileLink: "https://files.example.test/new.png"};
        const record = buildDependentRecord({
            forms: filledForms(),
            id: "child-id",
            creatorId: "owner-id",
            uploads: {profilePic: null, documents: {insuranceCard: newCard}},
            previous: {...dependent, documents: {...dependent.documents, insuranceCard: storedCard}},
        });

        expect(record.documents.insuranceCard).toEqual(newCard);
    });
});

describe("appendDependentId and isStoredFile", () => {
    test("appends to missing, array and keyed owner lists", () => {
        expect(appendDependentId(undefined, "new")).toEqual(["new"]);
        expect(appendDependentId(["a"], "new")).toEqual(["a", "new"]);
        expect(appendDependentId({k1: "a"}, "new")).toEqual(["a", "new"]);
        expect(appendDependentId(["new"], "new")).toEqual(["new"]);
    });

    test("recognizes only real stored file links", () => {
        expect(isStoredFile(storedCard)).toBe(true);
        expect(isStoredFile("N/A")).toBe(false);
        expect(isStoredFile(undefined)).toBe(false);
        expect(isStoredFile({fileName: "x"})).toBe(false);
    });
});

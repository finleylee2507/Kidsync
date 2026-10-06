import {describe, expect, test} from "vitest";
import {isRecognizableDependent, normalizeDependentRecord} from "../record";
import {dependent} from "../../../../tests/fixtures";

const bare = {id: "child-id", creator: "owner-id", basic: {firstName: "Sam", lastName: "Demo"}};

describe("recognizable dependent records", () => {
    test("needs an object with a string id and a named basic section", () => {
        expect(isRecognizableDependent(dependent)).toBe(true);
        expect(isRecognizableDependent(bare)).toBe(true);
        expect(isRecognizableDependent({id: "child-id", creator: "owner-id"})).toBe(false);
        expect(isRecognizableDependent({id: "child-id", basic: {}})).toBe(false);
        expect(isRecognizableDependent({id: "child-id", basic: "Sam"})).toBe(false);
        expect(isRecognizableDependent({basic: {firstName: "Sam"}})).toBe(false);
        expect(isRecognizableDependent(null)).toBe(false);
        expect(isRecognizableDependent([bare])).toBe(false);
    });

    test("optionally checks the record id against its table key", () => {
        expect(isRecognizableDependent(bare, "child-id")).toBe(true);
        expect(isRecognizableDependent(bare, "other-id")).toBe(false);
    });
});

describe("normalizeDependentRecord", () => {
    test("returns a complete stored record unchanged", () => {
        expect(normalizeDependentRecord(dependent)).toBe(dependent);
    });

    test("fills missing optional sections, files and reminders with stored placeholders", () => {
        const record = normalizeDependentRecord(bare);

        expect(record.id).toBe("child-id");
        expect(record.creator).toBe("owner-id");
        expect(record.basic).toEqual(expect.objectContaining({
            firstName: "Sam", lastName: "Demo", profilePic: "N/A", birthday: "N/A",
        }));
        expect(record.documents).toEqual({
            immunizationFile: "N/A", insuranceCard: "N/A", esaDocuments: "N/A", fsaDocuments: "N/A",
        });
        expect(record.emergency).toEqual({
            emergencyContactName: "", emergencyContactPhone: "", emergencyContactRelationship: "",
        });
        expect(record.education.startTime).toBe("N/A");
        expect(record.generalCare.allergies).toBe("N/A");
        expect(record.reminders).toBe("N/A");
    });

    test("keeps present values and only fills missing keys", () => {
        const partial = {...dependent, documents: {insuranceCard: {fileName: "card.pdf", fileLink: "https://x"}}};
        const record = normalizeDependentRecord(partial);

        expect(record.documents.insuranceCard).toEqual({fileName: "card.pdf", fileLink: "https://x"});
        expect(record.documents.immunizationFile).toBe("N/A");
        expect(record.basic).toBe(dependent.basic);
        expect(record.caretakers).toBe(dependent.caretakers);
    });

    test("keeps keyed reminder lists", () => {
        const reminders = {0: {taskName: "Nap", time: "13:00", schedule: {scheduleType: "recurring"}}};
        expect(normalizeDependentRecord({...dependent, reminders}).reminders).toBe(reminders);
    });

    test("rejects unrecognizable records and present-but-malformed data", () => {
        expect(normalizeDependentRecord({id: "child-id", basic: {}})).toBeNull();
        expect(normalizeDependentRecord({...dependent, reminders: [null]})).toBeNull();
        expect(normalizeDependentRecord({...dependent, reminders: "soon"})).toBeNull();
        expect(normalizeDependentRecord({...dependent, reminders: [{taskName: "Nap"}]})).toBeNull();
        expect(normalizeDependentRecord({...dependent, documents: "N/A"})).toBeNull();
        expect(normalizeDependentRecord({...dependent, emergency: ["Alex"]})).toBeNull();
    });
});

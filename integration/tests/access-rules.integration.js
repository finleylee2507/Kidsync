// Runs the app's own Firebase code against the emulators, which use the rules that get deployed.
import {afterAll, beforeAll, beforeEach, describe, expect, test} from "vitest";
import {deleteApp} from "firebase/app";
import {get, goOffline, ref, set} from "firebase/database";
import {getDownloadURL, ref as storageRef} from "firebase/storage";
import {auth, database, storage} from "../../src/services/firebase/client";
import {createUserAccountWithEmail, signInWithEmail} from "../../src/services/firebase/auth";
import {addNewUser, findUserId, updateUser} from "../../src/services/firebase/accounts";
import {addNewDependent, getNewDependentKey, updateDependent} from "../../src/services/firebase/dependents";
import {addNotification} from "../../src/services/firebase/notifications";
import {removeAccess, saveAccess} from "../../src/services/firebase/sharing";
import {uploadFile} from "../../src/services/firebase/storage";
import {toEmailKey} from "../../src/features/account/model/emailLookup";

const PASSWORD = "local-demo-password";
const runId = `${Date.now()}`;
const people = {
    maya: {name: "Maya Demo", email: `maya.${runId}@example.test`},
    sam: {name: "Sam Demo", email: `sam.${runId}@example.test`},
    stranger: {name: "Stranger Demo", email: `stranger.${runId}@example.test`},
};
const {maya, sam, stranger} = people;
let leo;

const actAs = async (person) => {
    const [succeeded] = await signInWithEmail(person.email, PASSWORD);
    expect(succeeded).toBe(true);
};

const read = async (path) => (await get(ref(database, path))).val();
const expectReadDenied = (path) => expect(get(ref(database, path))).rejects.toThrow(/permission denied/i);
const expectWriteDenied = (path, value) => expect(set(ref(database, path), value)).rejects.toThrow(/permission.denied/i);
const link = (...sections) => ({
    relationship: "babysitter",
    permissions: Object.fromEntries(["emergency", ...sections].map((section) => [section, true])),
});

const childRecord = (id, creator) => ({
    id,
    creator,
    basic: {firstName: "Leo", lastName: "Demo", birthday: "Sun, 12 Apr 2020 00:00:00 GMT", profilePic: "N/A"},
    emergency: {emergencyContactName: "Maya Demo"},
    education: {endTime: "14:45"},
    generalCare: {allergies: "Peanuts"},
    documents: {insuranceCard: "N/A"},
    reminders: "N/A",
});

const shareLeoWithSam = async (...sections) => {
    await actAs(maya);
    expect(await saveAccess({childId: leo, caretakerId: sam.uid, link: link(...sections)})).toBe(true);
};

beforeAll(async () => {
    // Stop here if the config ever points at a real project.
    expect(auth.app.options.projectId).toBe("demo-kidsync");
    expect(auth.emulatorConfig.host).toBe("127.0.0.1");

    for (const person of Object.values(people)) {
        expect(await createUserAccountWithEmail(person.email, PASSWORD)).toEqual([true, null]);
        person.uid = auth.currentUser.uid;
        const record = {id: person.uid, displayName: person.name, email: person.email, isThirdParty: false};
        expect(await addNewUser(record, toEmailKey(person.email), person.uid)).toBe(true);
    }
});

beforeEach(async () => {
    await actAs(maya);
    leo = getNewDependentKey();
    expect(await addNewDependent(childRecord(leo, maya.uid), leo, maya.uid)).toBe(true);
});

afterAll(async () => {
    goOffline(database);
    await deleteApp(auth.app);
    delete globalThis[Symbol.for("kidsync.firebase.clients")];
});

describe("access rules", () => {
    test("a parent can read and change their whole child", async () => {
        expect(await updateDependent({education: {endTime: "15:00"}}, leo)).toBe(true);
        expect((await read(`dependents/${leo}`)).education.endTime).toBe("15:00");
    });

    test("a stranger can't read, change or take over a child", async () => {
        await actAs(stranger);

        await expectReadDenied("dependents");
        await expectReadDenied(`dependents/${leo}`);
        await expectReadDenied(`dependents/${leo}/basic/firstName`);
        await expectWriteDenied(`dependents/${leo}/creator`, stranger.uid);
        await expectWriteDenied(`dependents/${leo}/caretakers/${stranger.uid}`, link("documents"));
    });

    test("a caretaker reads only what is shared, and can't give themselves more", async () => {
        await shareLeoWithSam("generalCare");
        await actAs(sam);

        expect((await read(`dependents/${leo}/generalCare`)).allergies).toBe("Peanuts");
        expect(await read(`dependents/${leo}/basic/firstName`)).toBe("Leo");
        await expectReadDenied(`dependents/${leo}`);
        await expectReadDenied(`dependents/${leo}/basic`);
        await expectReadDenied(`dependents/${leo}/education`);
        await expectWriteDenied(`dependents/${leo}/caretakers/${sam.uid}/permissions/education`, true);
    });

    test("a removed caretaker loses everything, even mid pick-up", async () => {
        await shareLeoWithSam();
        await actAs(sam);
        expect(await updateUser({[`currentlyInCare/${leo}`]: true}, sam.uid)).toBe(true);

        await actAs(maya);
        expect(await removeAccess({childId: leo, caretakerId: sam.uid})).toBe(true);

        await actAs(sam);
        await expectReadDenied(`dependents/${leo}/emergency`);
        expect((await read(`users/${sam.uid}`)).currentlyInCare?.[leo]).toBeUndefined();
    });

    test("you can't read someone's account or claim their email", async () => {
        await actAs(stranger);

        await expectReadDenied(`users/${maya.uid}`);
        await expectReadDenied("userIdByEmail");
        await expectWriteDenied(`userIdByEmail/${toEmailKey(sam.email)}`, stranger.uid);
        expect(await findUserId(toEmailKey(sam.email.toUpperCase()))).toEqual([true, sam.uid]);
    });

    test("only a caretaker of the child can notify the parent", async () => {
        const pickedUp = (person) => ({type: "pickedUp", actorName: person.name, childName: "Leo", childId: leo});
        await shareLeoWithSam();

        await actAs(sam);
        expect(await addNotification(maya.uid, pickedUp(sam))).toBe(true);
        await actAs(stranger);
        expect(await addNotification(maya.uid, pickedUp(stranger))).toBe(false);
    });

    test("nobody else can open or add files in your folder", async () => {
        const file = new Uint8Array([1]);
        file.name = "insurance.pdf";
        const [uploaded, url] = await uploadFile(file, maya.uid);
        expect(uploaded).toBe(true);

        await actAs(stranger);
        const path = decodeURIComponent(new URL(url).pathname.split("/o/")[1]);
        await expect(getDownloadURL(storageRef(storage, path))).rejects.toThrow(/unauthorized/);
        expect(await uploadFile(file, maya.uid)).toEqual([false, ""]);
    });
});

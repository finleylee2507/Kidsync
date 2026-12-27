// Requires local demo-kidsync Auth/RTDB/Storage emulators. No production credentials.
import {afterAll, beforeAll, expect, test} from "vitest";
import {deleteApp} from "firebase/app";
import {deleteUser} from "firebase/auth";
import {get, goOffline, ref} from "firebase/database";
import {deleteObject, getMetadata, ref as storageRef} from "firebase/storage";
import {auth, database, storage} from "../../src/services/firebase/client";
import {createUserAccountWithEmail, signInWithEmail, signOut} from "../../src/services/firebase/auth";
import {addNewUser, updateUser} from "../../src/services/firebase/accounts";
import {addNewDependent, updateDependent, deleteDependent, getNewDependentKey} from "../../src/services/firebase/dependents";
import {addNewClient} from "../../src/services/firebase/sharing";
import {uploadFile} from "../../src/services/firebase/storage";

let uid;
let initialRules;
const createdDependentKeys = [];
const runId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
const email = `services-${runId}@example.test`;
const childId = `service-child-${runId}`;
const sitterId = `service-sitter-${runId}`;
const emailHash = `service-email-hash-${runId}`;
const fileName = `service-demo-${runId}.txt`;
const localDatabase = "http://127.0.0.1:9000";
const project = "demo-kidsync";
const databaseName = `${project}-default-rtdb`;

const seed = async (path, body) => {
    const response = await fetch(`${localDatabase}/${path}.json?ns=${databaseName}`, {
        method: "PUT", headers: {Authorization: "Bearer owner", "Content-Type": "application/json"},
        body: JSON.stringify(body),
    });
    expect(response.ok).toBe(true);
};

beforeAll(async () => {
    // Fail before operations if configuration accidentally targets a live project.
    expect(auth.app.options.projectId).toBe(project);
    expect(auth.emulatorConfig.host).toBe("127.0.0.1");
    const existing = await fetch(`${localDatabase}/.settings/rules.json?ns=${databaseName}`, {
        headers: {Authorization: "Bearer owner"},
    });
    expect(existing.ok).toBe(true);
    initialRules = await existing.json();
    const rules = await fetch(`${localDatabase}/.settings/rules.json?ns=${databaseName}`, {
        method: "PUT", headers: {Authorization: "Bearer owner", "Content-Type": "application/json"},
        body: JSON.stringify({rules: {
            users: {".read": true, ".write": false},
            dependents: {".read": true, ".write": false},
            emailToID: {".read": true, ".write": false},
        }}),
    });
    expect(rules.ok).toBe(true);
    expect(await createUserAccountWithEmail(email, "local-service-password")).toEqual([true, null]);
    uid = auth.currentUser.uid;
    await seed(`users/${uid}`, {id: uid, displayName: "Service Demo", clients: []});
    await seed(`dependents/${childId}`, {id: childId, creator: uid});
});

afterAll(async () => {
    try {
        if (uid) {
            await seed(`users/${uid}`, null);
            await seed(`users/${sitterId}`, null);
            await seed(`dependents/${childId}`, null);
            for (const key of createdDependentKeys) {
                await seed(`dependents/${key}`, null);
            }
            await seed(`emailToID/${emailHash}`, null);
            try {
                await deleteObject(storageRef(storage, `dependent-files/${fileName}`));
            } catch (error) {
                if (error.code !== "storage/object-not-found") {
                    throw error;
                }
            }
            if (auth.currentUser?.uid === uid) {
                await deleteUser(auth.currentUser);
            }
        }
    } finally {
        try {
            if (initialRules) {
                const restored = await fetch(`${localDatabase}/.settings/rules.json?ns=${databaseName}`, {
                    method: "PUT", headers: {Authorization: "Bearer owner", "Content-Type": "application/json"},
                    body: JSON.stringify(initialRules),
                });
                expect(restored.ok).toBe(true);
            }
        } finally {
            goOffline(database);
            await deleteApp(auth.app);
            delete globalThis[Symbol.for("kidsync.firebase.clients")];
        }
    }
});

test("preserves real auth sign-out/sign-in result contracts", async () => {
    await signOut();
    expect(auth.currentUser).toBeNull();
    expect(await signInWithEmail(email, "local-service-password")).toEqual([true, null]);
    expect(auth.currentUser.uid).toBe(uid);
});

test("preserves denied-write booleans without deleting existing records", async () => {
    expect(await updateUser({displayName: "Changed"}, uid)).toBe(false);
    expect(await addNewUser({id: uid}, "fake-hash", uid)).toBe(false);
    expect(await deleteDependent(childId)).toBe(false);
    expect((await get(ref(database, `users/${uid}`))).val().displayName).toBe("Service Demo");
    expect((await get(ref(database, `dependents/${childId}`))).exists()).toBe(true);
    expect(typeof getNewDependentKey()).toBe("string");
});

test("preserves positive profile/dependent/grant flows under local-only writable rules", async () => {
    // Local service check only, not production authorization policy.
    expect(auth.app.options.projectId).toBe("demo-kidsync");
    const response = await fetch(`${localDatabase}/.settings/rules.json?ns=${databaseName}`, {
        method: "PUT", headers: {Authorization: "Bearer owner", "Content-Type": "application/json"},
        body: JSON.stringify({rules: {".read": "auth != null", ".write": "auth != null"}}),
    });
    expect(response.ok).toBe(true);
    expect(await addNewUser({id: uid, displayName: "Service Demo"}, emailHash, uid)).toBe(true);
    const key = getNewDependentKey();
    createdDependentKeys.push(key);
    expect(await addNewDependent({id: key, creator: uid}, {dependents: [key]}, key, uid)).toBe(true);
    expect((await get(ref(database, `users/${uid}/dependents`))).val()).toEqual([key]);
    expect(await addNewClient({clients: [{id: key, permissions: ["emergency"]}]},
        {caretakers: [{id: sitterId, permissions: ["emergency"]}]}, sitterId, key)).toBe(true);
    expect((await get(ref(database, `users/${sitterId}/clients`))).val()[0].id).toBe(key);
    expect(await updateDependent({basic: {firstName: "Sam Demo"}}, key)).toBe(true);
    expect((await get(ref(database, `dependents/${key}/basic/firstName`))).val()).toBe("Sam Demo");
    expect(await deleteDependent(key)).toBe(true);
    expect((await get(ref(database, `dependents/${key}`))).exists()).toBe(false);
});

test("preserves upload result tuple with a local download URL", async () => {
    const file = new Uint8Array([100, 101, 109, 111]);
    file.name = fileName;
    const [success, link] = await uploadFile(file, "dependent-files");
    expect(success).toBe(true);
    const url = new URL(link);
    expect(url.hostname).toBe("127.0.0.1");
    expect(url.port).toBe("9199");
    expect((await getMetadata(storageRef(storage, `dependent-files/${fileName}`))).size).toBe(4);
});

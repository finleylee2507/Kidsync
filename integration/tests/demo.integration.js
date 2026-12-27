// Runs against the emulators and the real rules, like access-rules.integration.js.
import {afterAll, beforeAll, expect, test, vi} from "vitest";
import {deleteApp} from "firebase/app";
import {get, goOffline, ref} from "firebase/database";
import {auth, database} from "../../src/services/firebase/client";
import {startDemo} from "../../src/helpers/demo";

const read = async (path) => (await get(ref(database, path))).val();

beforeAll(() => {
    // Stop here if the config ever points at a real project.
    expect(auth.app.options.projectId).toBe("demo-kidsync");

    const saved = new Map();
    vi.stubGlobal("localStorage", {
        getItem: (key) => saved.get(key) ?? null,
        setItem: (key, value) => saved.set(key, value),
    });
});

afterAll(async () => {
    goOffline(database);
    await deleteApp(auth.app);
    delete globalThis[Symbol.for("kidsync.firebase.clients")];
});

test("exploring as a caretaker opens a family where Leo is shared, but his school details are not", async () => {
    expect(await startDemo("caretaker")).toBe(true);

    const sam = await read(`users/${auth.currentUser.uid}`);
    expect(sam.displayName).toBe("Sam Park");

    const [leoId] = Object.keys(sam.clients);
    expect(await read(`dependents/${leoId}/basic/firstName`)).toBe("Leo");
    await expect(read(`dependents/${leoId}/education`)).rejects.toThrow(/permission denied/i);
});

import {beforeEach, describe, expect, test, vi} from "vitest";
import {getApps, initializeApp} from "firebase/app";
import {connectAuthEmulator} from "firebase/auth";
import {connectDatabaseEmulator} from "firebase/database";
import {connectStorageEmulator} from "firebase/storage";

vi.mock("firebase/app", () => ({
    getApps: vi.fn(() => []), initializeApp: vi.fn((options) => ({name: "[DEFAULT]", options})),
}));
vi.mock("firebase/auth", () => ({getAuth: vi.fn(() => ({})), connectAuthEmulator: vi.fn()}));
vi.mock("firebase/database", () => ({getDatabase: vi.fn(() => ({})), connectDatabaseEmulator: vi.fn()}));
vi.mock("firebase/storage", () => ({getStorage: vi.fn(() => ({})), connectStorageEmulator: vi.fn()}));

vi.unmock("../client");

const cacheKey = Symbol.for("kidsync.firebase.clients");
beforeEach(() => {
    delete globalThis[cacheKey];
    vi.resetModules();
    vi.clearAllMocks();
    getApps.mockReturnValue([]);
});

describe("Firebase client bootstrap", () => {
    test("returns clients connected to all local services", async () => {
        const {getFirebaseClients} = await import("../client");
        const clients = getFirebaseClients();
        expect(initializeApp.mock.calls[0][0].projectId).toBe("demo-kidsync");
        expect(connectAuthEmulator).toHaveBeenCalledWith(clients.auth,
            "http://127.0.0.1:9099", {disableWarnings: true});
        expect(connectDatabaseEmulator).toHaveBeenCalledWith(clients.database, "127.0.0.1", 9000);
        expect(connectStorageEmulator).toHaveBeenCalledWith(clients.storage, "127.0.0.1", 9199);
    });

    test("does not initialize or reconnect during repeated access and module reload", async () => {
        const first = (await import("../client")).getFirebaseClients();
        vi.resetModules();
        const second = (await import("../client")).getFirebaseClients();
        expect(second).toBe(first);
        expect(initializeApp).toHaveBeenCalledTimes(1);
        expect(connectDatabaseEmulator).toHaveBeenCalledTimes(1);
    });

    test("never connects emulator transports for a fresh opted-in live client", async () => {
        const {getFirebaseClients} = await import("../client");
        delete globalThis[cacheKey];
        vi.clearAllMocks();
        const env = {
            VITE_FIREBASE_MODE: "live", VITE_ALLOW_LIVE_FIREBASE: "true",
            VITE_API_KEY: "fake-key", VITE_PROJECT_ID: "kidsync-finley",
            VITE_AUTH_DOMAIN: "kidsync-finley.firebaseapp.com",
            VITE_DATABASE_URL: "https://kidsync-finley-default-rtdb.firebaseio.com",
            VITE_STORAGE_BUCKET: "kidsync-finley.appspot.com",
            VITE_MESSAGING_SENDER_ID: "fake", VITE_APP_ID: "fake",
        };
        const first = getFirebaseClients(env);
        expect(getFirebaseClients(env)).toBe(first);
        expect(initializeApp).toHaveBeenCalledTimes(1);
        expect(connectAuthEmulator).not.toHaveBeenCalled();
        expect(connectDatabaseEmulator).not.toHaveBeenCalled();
        expect(connectStorageEmulator).not.toHaveBeenCalled();
    });

    test("rejects an unmanaged default app before creating or connecting clients", async () => {
        getApps.mockReturnValue([{name: "[DEFAULT]", options: {projectId: "yourturn-bb7ce"}}]);
        await expect(import("../client")).rejects.toThrow(/unmanaged|reload/i);
        expect(initializeApp).not.toHaveBeenCalled();
    });

    test("rejects a configuration switch instead of reusing the wrong session", async () => {
        const {getFirebaseClients} = await import("../client");
        getFirebaseClients();
        expect(() => getFirebaseClients({
            VITE_FIREBASE_MODE: "live", VITE_ALLOW_LIVE_FIREBASE: "true",
            VITE_API_KEY: "fake-key", VITE_PROJECT_ID: "kidsync-finley",
            VITE_AUTH_DOMAIN: "kidsync-finley.firebaseapp.com",
            VITE_DATABASE_URL: "https://kidsync-finley-default-rtdb.firebaseio.com",
            VITE_STORAGE_BUCKET: "kidsync-finley.appspot.com",
            VITE_MESSAGING_SENDER_ID: "fake", VITE_APP_ID: "fake",
        })).toThrow(/reload|configuration/i);
        expect(initializeApp).toHaveBeenCalledTimes(1);
    });
});

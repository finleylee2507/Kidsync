import {getApps, initializeApp} from "firebase/app";
import {connectAuthEmulator, getAuth} from "firebase/auth";
import {connectDatabaseEmulator, getDatabase} from "firebase/database";
import {connectStorageEmulator, getStorage} from "firebase/storage";
import {readFirebaseSettings} from "../../config/firebase";

const cacheKey = Symbol.for("kidsync.firebase.clients");

export const getFirebaseClients = (env = import.meta.env ?? {}) => {
    const settings = readFirebaseSettings(env);
    const signature = JSON.stringify(settings);
    const cached = globalThis[cacheKey];
    const hasConfigChanged = Boolean(cached) && cached.signature !== signature;

    if (hasConfigChanged) {
        throw new Error("Firebase configuration changed. Reload before switching environments.");
    }

    if (cached) {
        return cached.clients;
    }

    if (getApps().some((app) => app.name === "[DEFAULT]")) {
        throw new Error("An unmanaged Firebase app already exists. Reload before connecting.");
    }

    const firebase = initializeApp(settings.config);
    const auth = getAuth(firebase);
    const database = getDatabase(firebase);
    const storage = getStorage(firebase);

    if (settings.mode === "emulator") {
        connectAuthEmulator(auth, "http://127.0.0.1:9099", {disableWarnings: true});
        connectDatabaseEmulator(database, "127.0.0.1", 9000);
        connectStorageEmulator(storage, "127.0.0.1", 9199);
    }

    const clients = {firebase, auth, database, storage};
    globalThis[cacheKey] = {signature, clients};
    return clients;
};

export const {auth, database, storage} = getFirebaseClients();

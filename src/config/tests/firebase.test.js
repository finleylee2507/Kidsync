import {describe, expect, test} from "vitest";
import {readFirebaseSettings} from "../firebase";

const live = {
    VITE_FIREBASE_MODE: "live", VITE_ALLOW_LIVE_FIREBASE: "true",
    VITE_API_KEY: "example-public-web-key", VITE_PROJECT_ID: "kidsync-finley",
    VITE_AUTH_DOMAIN: "kidsync-finley.firebaseapp.com",
    VITE_DATABASE_URL: "https://kidsync-finley-default-rtdb.firebaseio.com",
    VITE_STORAGE_BUCKET: "kidsync-finley.appspot.com",
    VITE_MESSAGING_SENDER_ID: "example-sender", VITE_APP_ID: "example-app",
};

describe("Firebase runtime safety", () => {
    test("defaults to the fixed demo project without live settings", () => {
        const settings = readFirebaseSettings({VITE_PROJECT_ID: "yourturn-bb7ce"});
        expect(settings.mode).toBe("emulator");
        expect(settings.config.projectId).toBe("demo-kidsync");
        expect(settings.config.apiKey).toBe("demo-local-key");
    });

    test("rejects unknown modes", () => {
        expect(() => readFirebaseSettings({VITE_FIREBASE_MODE: "production"})).toThrow(/mode/i);
    });

    test("requires a separate live opt-in", () => {
        expect(() => readFirebaseSettings({...live, VITE_ALLOW_LIVE_FIREBASE: "false"})).toThrow(/opt.in/i);
    });

    test.each(["VITE_API_KEY", "VITE_PROJECT_ID", "VITE_AUTH_DOMAIN", "VITE_DATABASE_URL",
        "VITE_STORAGE_BUCKET", "VITE_MESSAGING_SENDER_ID", "VITE_APP_ID"])(
        "rejects an opted-in live configuration missing %s", (key) => {
            expect(() => readFirebaseSettings({...live, [key]: ""})).toThrow(/missing/i);
        }
    );

    test("rejects the historical shared project", () => {
        expect(() => readFirebaseSettings({...live, VITE_PROJECT_ID: "yourturn-bb7ce"})).toThrow(/project/i);
    });

    test.each(["VITE_AUTH_DOMAIN", "VITE_DATABASE_URL", "VITE_STORAGE_BUCKET"])(
        "rejects %s targeting another project", (key) => {
            expect(() => readFirebaseSettings({...live, [key]: "https://yourturn-bb7ce.web.app"})).toThrow(/project/i);
        }
    );

    test("maps a complete explicitly opted-in portfolio configuration", () => {
        expect(readFirebaseSettings(live)).toEqual({mode: "live", config: {
            apiKey: "example-public-web-key", projectId: "kidsync-finley",
            authDomain: "kidsync-finley.firebaseapp.com",
            databaseURL: "https://kidsync-finley-default-rtdb.firebaseio.com",
            storageBucket: "kidsync-finley.appspot.com",
            messagingSenderId: "example-sender", appId: "example-app",
        }});
    });
});

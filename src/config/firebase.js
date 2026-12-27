const portfolioProject = "kidsync-finley";
const demoProject = "demo-kidsync";

export const readFirebaseSettings = (env = {}) => {
    const mode = env.VITE_FIREBASE_MODE || "emulator";

    if (mode === "emulator") {
        return {mode, config: {
            apiKey: "demo-local-key",
            authDomain: `${demoProject}.firebaseapp.com`,
            databaseURL: `https://${demoProject}-default-rtdb.firebaseio.com`,
            projectId: demoProject,
            storageBucket: `${demoProject}.appspot.com`,
            messagingSenderId: "000000000000",
            appId: "demo-kidsync-app",
        }};
    }

    if (mode !== "live") {
        throw new Error("Unknown Firebase mode. Use emulator or live.");
    }

    if (env.VITE_ALLOW_LIVE_FIREBASE !== "true") {
        throw new Error("Live Firebase requires a separate explicit opt-in.");
    }

    const fields = {
        apiKey: "VITE_API_KEY",
        authDomain: "VITE_AUTH_DOMAIN",
        databaseURL: "VITE_DATABASE_URL",
        projectId: "VITE_PROJECT_ID",
        storageBucket: "VITE_STORAGE_BUCKET",
        messagingSenderId: "VITE_MESSAGING_SENDER_ID",
        appId: "VITE_APP_ID",
    };
    const config = {};

    for (const [key, variable] of Object.entries(fields)) {
        const value = env[variable]?.trim();

        if (!value) {
            throw new Error(`Missing Firebase configuration field: ${variable}`);
        }

        config[key] = value;
    }

    if (config.projectId !== portfolioProject) {
        throw new Error("Live Firebase must use the approved portfolio project.");
    }

    const hasExpectedEndpoints = config.authDomain === `${portfolioProject}.firebaseapp.com`
        && config.databaseURL === `https://${portfolioProject}-default-rtdb.firebaseio.com`
        && config.storageBucket === `${portfolioProject}.appspot.com`;

    if (!hasExpectedEndpoints) {
        throw new Error("Firebase endpoints must match the approved portfolio project.");
    }

    return {mode, config};
};

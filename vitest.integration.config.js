import {fileURLToPath} from "node:url";
import {defineConfig} from "vitest/config";

export default defineConfig({
    root: fileURLToPath(new URL("./", import.meta.url)),
    test: {
        include: ["integration/tests/**/*.integration.js"],
        environment: "node",
        env: {VITE_FIREBASE_MODE: "emulator", VITE_ALLOW_LIVE_FIREBASE: "false"},
        threads: false,
        testTimeout: 15000,
        hookTimeout: 15000,
    },
});

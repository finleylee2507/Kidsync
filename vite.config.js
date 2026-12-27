import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
    plugins: [react()],
    build: {
        rollupOptions: {
            output: {
                // Big libraries get their own files so they stay cached when only app code changes.
                manualChunks: {
                    react: ["react", "react-dom", "react-router-dom"],
                    mantine: ["@mantine/core", "@mantine/hooks", "@mantine/form", "@mantine/dates"],
                    firebase: ["firebase/app", "firebase/auth", "firebase/database", "firebase/storage"],
                },
            },
        },
    },
    test: {
        globals: true,
        environment: "jsdom",
        setupFiles: "./src/tests/setup.js",
    },
});

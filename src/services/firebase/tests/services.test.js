import {beforeEach, describe, expect, test, vi} from "vitest";
import * as accountServices from "../accounts";
import * as authServices from "../auth";
import * as dependentServices from "../dependents";
import * as notificationServices from "../notifications";
import * as sharingServices from "../sharing";
import * as storageServices from "../storage";
const service = {...accountServices, ...authServices, ...dependentServices, ...notificationServices,
    ...sharingServices, ...storageServices};
import * as db from "firebase/database";
import * as auth from "firebase/auth";
import * as storage from "firebase/storage";

vi.mock("firebase/app", () => ({initializeApp: vi.fn(() => ({name: "[DEFAULT]"})), getApps: vi.fn(() => [])}));
vi.mock("firebase/database", () => ({
    getDatabase: vi.fn(() => ({})), connectDatabaseEmulator: vi.fn(),
    ref: vi.fn((database, path = "") => ({path})),
    child: vi.fn((reference, path) => ({path})),
    push: vi.fn(() => ({key: "dependent-key"})), onValue: vi.fn(),
    set: vi.fn(), update: vi.fn(), remove: vi.fn(),
    serverTimestamp: vi.fn(() => "server-time"),
}));
vi.mock("firebase/auth", () => ({
    getAuth: vi.fn(() => ({currentUser: {uid: "owner"}})), connectAuthEmulator: vi.fn(),
    GoogleAuthProvider: class {addScope = vi.fn();},
    createUserWithEmailAndPassword: vi.fn(), deleteUser: vi.fn(), onAuthStateChanged: vi.fn(),
    sendPasswordResetEmail: vi.fn(), signInWithEmailAndPassword: vi.fn(),
    signInWithPopup: vi.fn(), signOut: vi.fn(),
}));
vi.mock("firebase/storage", () => ({
    getStorage: vi.fn(() => ({})), connectStorageEmulator: vi.fn(),
    ref: vi.fn((instance, path) => ({path})), uploadBytes: vi.fn(), getDownloadURL: vi.fn(),
}));

beforeEach(() => {
    vi.clearAllMocks();
    db.set.mockReset().mockResolvedValue(undefined);
    db.update.mockReset().mockResolvedValue(undefined);
    db.remove.mockReset().mockResolvedValue(undefined);
    auth.createUserWithEmailAndPassword.mockReset().mockResolvedValue({});
    auth.signInWithEmailAndPassword.mockReset().mockResolvedValue({});
    auth.sendPasswordResetEmail.mockReset().mockResolvedValue(undefined);
    storage.uploadBytes.mockReset().mockResolvedValue({});
    storage.getDownloadURL.mockReset().mockResolvedValue("http://localhost/demo.txt");
});

describe("Firebase service contracts", () => {
    test("writes a profile and its email index at the existing paths", async () => {
        const record = {id: "owner", displayName: "Demo"};
        expect(await service.addNewUser(record, "email-hash", "owner")).toBe(true);
        expect(db.set).toHaveBeenNthCalledWith(1, {path: "users/owner"}, record);
        expect(db.set).toHaveBeenNthCalledWith(2, {path: "emailToID/email-hash"}, "owner");
    });

    test("reports a failed profile write as false and skips the index", async () => {
        db.set.mockRejectedValueOnce(new Error("Denied"));
        expect(await service.addNewUser({id: "owner"}, "hash", "owner")).toBe(false);
        expect(db.set).toHaveBeenCalledTimes(1);
    });

    test("saves an unread notification under the recipient, or reports false", async () => {
        const message = {type: "pickedUp", actorName: "Jordan", childName: "Sam"};

        expect(await service.addNotification("owner", message)).toBe(true);
        expect(db.push).toHaveBeenCalledWith({path: "notifications/owner"},
            {...message, createdAt: "server-time", read: false});

        db.push.mockImplementationOnce(() => Promise.reject(new Error("Denied")));
        expect(await service.addNotification("owner", message)).toBe(false);
    });

    test("updates the existing user path", async () => {
        expect(await service.updateUser({displayName: "Demo"}, "owner")).toBe(true);
        expect(db.update).toHaveBeenCalledWith({path: "users/owner"}, {displayName: "Demo"});
    });

    test("creates a dependent then links it to its owner", async () => {
        const record = {id: "child", creator: "owner"};
        expect(await service.addNewDependent(record, {dependents: ["child"]}, "child", "owner")).toBe(true);
        expect(db.set).toHaveBeenCalledWith({path: "dependents/child"}, record);
        expect(db.update).toHaveBeenCalledWith({path: "users/owner"}, {dependents: ["child"]});
        expect(service.getNewDependentKey()).toBe("dependent-key");
    });

    test("updates and deletes the same dependent path", async () => {
        expect(await service.updateDependent({basic: {}}, "child")).toBe(true);
        expect(db.update).toHaveBeenCalledWith({path: "dependents/child"}, {basic: {}});
        expect(await service.deleteDependent("child")).toBe(true);
        expect(db.remove).toHaveBeenCalledWith({path: "dependents/child"});
    });

    test("keeps grant writes and arguments unchanged", async () => {
        const clients = {clients: [{id: "child"}]};
        const caretakers = {caretakers: [{id: "sitter"}]};
        expect(await service.addNewClient(clients, caretakers, "sitter", "child")).toBe(true);
        expect(db.update).toHaveBeenNthCalledWith(1, {path: "users/sitter"}, clients);
        expect(db.update).toHaveBeenNthCalledWith(2, {path: "dependents/child"}, caretakers);
    });

    test.each(["updateUser", "updateDependent", "deleteDependent"])("keeps %s write rejection as false", async (name) => {
        db.update.mockRejectedValue(new Error("Denied"));
        db.remove.mockRejectedValue(new Error("Denied"));
        const args = name === "deleteDependent" ? ["child"] : [{name: "Demo"}, "child"];
        expect(await service[name](...args)).toBe(false);
    });

    test("preserves successful email auth tuples", async () => {
        expect(await service.createUserAccountWithEmail("demo@example.test", "password")).toEqual([true, null]);
        expect(await service.signInWithEmail("demo@example.test", "password")).toEqual([true, null]);
        expect(auth.signInWithEmailAndPassword).toHaveBeenCalledWith(expect.anything(), "demo@example.test", "password");
    });

    test("preserves the Firebase error in failed email auth", async () => {
        const error = new Error("Invalid credentials");
        auth.signInWithEmailAndPassword.mockRejectedValue(error);
        expect(await service.signInWithEmail("demo@example.test", "wrong")).toEqual([false, error]);
    });

    test("returns false for a failed recovery email", async () => {
        auth.sendPasswordResetEmail.mockRejectedValue(new Error("Denied"));
        expect(await service.sendPasswordRecoveryEmail("demo@example.test")).toBe(false);
    });

    test("uploads to the existing filename and returns a URL tuple", async () => {
        const file = {name: "demo.txt"};
        expect(await service.uploadFile(file, "dependent-files")).toEqual([true, "http://localhost/demo.txt"]);
        expect(storage.uploadBytes).toHaveBeenCalledWith({path: "dependent-files/demo.txt"}, file);
    });

    test("returns the existing failed upload tuple", async () => {
        storage.uploadBytes.mockRejectedValue(new Error("Denied"));
        expect(await service.uploadFile({name: "demo.txt"}, "dependent-files")).toEqual([false, ""]);
        expect(storage.getDownloadURL).not.toHaveBeenCalled();
    });

    test("recognizes linked Google credentials after a password provider", () => {
        expect(service.isAuthenticatedThroughThirdParty({providerData: [
            {providerId: "password"}, {providerId: "google.com"},
        ]})).toBe(true);
    });

    test("requests Google email scope and propagates a closed-popup error", async () => {
        const error = Object.assign(new Error("Closed"), {code: "auth/popup-closed-by-user"});
        auth.signInWithPopup.mockRejectedValueOnce(error);
        await expect(service.signInWithGoogle()).rejects.toBe(error);
        expect(auth.signInWithPopup.mock.calls[0][1].addScope).toHaveBeenCalledWith("email");
    });

    test("forwards sign-out and identifies password versus Google users", async () => {
        await service.signOut();
        expect(auth.signOut).toHaveBeenCalledTimes(1);
        expect(service.isAuthenticatedThroughThirdParty({providerData: [{providerId: "password"}]})).toBe(false);
        expect(service.isAuthenticatedThroughThirdParty({providerData: [{providerId: "google.com"}]})).toBe(true);
    });
});

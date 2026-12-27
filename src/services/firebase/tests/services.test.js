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
    update: vi.fn(),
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
    db.update.mockReset().mockResolvedValue(undefined);
    auth.createUserWithEmailAndPassword.mockReset().mockResolvedValue({});
    auth.signInWithEmailAndPassword.mockReset().mockResolvedValue({});
    auth.sendPasswordResetEmail.mockReset().mockResolvedValue(undefined);
    storage.uploadBytes.mockReset().mockResolvedValue({});
    storage.getDownloadURL.mockReset().mockResolvedValue("http://localhost/demo.txt");
});

describe("Firebase service contracts", () => {
    test("saves a new profile and its email lookup in one write", async () => {
        const record = {id: "owner", displayName: "Demo"};
        expect(await service.addNewUser(record, "demo@example,test", "owner")).toBe(true);
        expect(db.update).toHaveBeenCalledTimes(1);
        expect(db.update).toHaveBeenCalledWith({path: ""}, {
            "users/owner/id": "owner",
            "users/owner/displayName": "Demo",
            "userIdByEmail/demo@example,test": "owner",
        });
    });

    test("saves an unread notification under the recipient, or reports false", async () => {
        const message = {type: "pickedUp", actorName: "Jordan", childName: "Sam", childId: "child"};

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

    test("creates a child and links it to the parent in one write", async () => {
        const record = {id: "child", creator: "owner"};
        expect(await service.addNewDependent(record, "child", "owner")).toBe(true);
        expect(db.update).toHaveBeenCalledTimes(1);
        expect(db.update).toHaveBeenCalledWith({path: ""},
            {"dependents/child": record, "users/owner/dependents/child": true});
        expect(service.getNewDependentKey()).toBe("dependent-key");
    });

    test("updates a child in place", async () => {
        expect(await service.updateDependent({basic: {}}, "child")).toBe(true);
        expect(db.update).toHaveBeenCalledWith({path: "dependents/child"}, {basic: {}});
    });

    test("deletes a child and every link to it in one write", async () => {
        const record = {id: "child", creator: "owner", caretakers: {sitter: {}, grandma: {}}};
        expect(await service.deleteDependent(record)).toBe(true);
        expect(db.update).toHaveBeenCalledTimes(1);
        expect(db.update).toHaveBeenCalledWith({path: ""}, {
            "dependents/child": null,
            "users/owner/dependents/child": null,
            "users/sitter/clients/child": null,
            "users/sitter/currentlyInCare/child": null,
            "users/grandma/clients/child": null,
            "users/grandma/currentlyInCare/child": null,
        });
    });

    test("saves and removes both copies of a share in one write", async () => {
        const link = {relationship: "babysitter", permissions: {emergency: true}};
        expect(await service.saveAccess({childId: "child", caretakerId: "sitter", link})).toBe(true);
        expect(db.update).toHaveBeenLastCalledWith({path: ""},
            {"dependents/child/caretakers/sitter": link, "users/sitter/clients/child": link});

        expect(await service.removeAccess({childId: "child", caretakerId: "sitter"})).toBe(true);
        expect(db.update).toHaveBeenLastCalledWith({path: ""}, {
            "dependents/child/caretakers/sitter": null,
            "users/sitter/clients/child": null,
            "users/sitter/currentlyInCare/child": null,
        });
        expect(db.update).toHaveBeenCalledTimes(2);
    });

    test("reports a refused write as false", async () => {
        db.update.mockRejectedValue(new Error("Denied"));
        expect(await service.updateUser({name: "Demo"}, "owner")).toBe(false);
        expect(await service.deleteDependent({id: "child", creator: "owner"})).toBe(false);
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

    test("uploads into the owner's folder and returns a URL tuple", async () => {
        const file = {name: "demo.txt"};
        expect(await service.uploadFile(file, "owner")).toEqual([true, "http://localhost/demo.txt"]);
        const [{path}, uploaded] = storage.uploadBytes.mock.calls[0];
        expect(path).toMatch(/^user-files\/owner\/[^/]+\/demo\.txt$/);
        expect(uploaded).toBe(file);
    });

    test("returns the existing failed upload tuple", async () => {
        storage.uploadBytes.mockRejectedValue(new Error("Denied"));
        expect(await service.uploadFile({name: "demo.txt"}, "owner")).toEqual([false, ""]);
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

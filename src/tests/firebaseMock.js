import {vi} from "vitest";

// One test-only external boundary, shared by mocks of the direct owning modules.
// The fake auth listener reports the current user immediately, like Firebase.
let authUser;
const listeners = new Set();

export const __setAuthUser = (nextUser) => {
    authUser = nextUser;
    listeners.forEach((listener) => listener(authUser));
};
export const __resetAuthUser = () => {
    authUser = undefined;
};

const useDbData = vi.fn();

// The fake database: "/users/owner-id/displayName" reads tables.users["owner-id"].displayName.
// A table that is undefined is still loading.
export const serveTables = (tables) => {
    useDbData.mockImplementation((path) => {
        if (!path) {
            return [undefined, null];
        }

        const [table, ...keys] = path.split("/").filter(Boolean);
        if (tables[table] === undefined) {
            return [undefined, null];
        }

        return [keys.reduce((value, key) => value?.[key], tables[table]) ?? null, null];
    });
};

export const firebaseMock = {
    __setAuthUser,
    __resetAuthUser,
    subscribeToAuth: vi.fn((listener) => {
        listeners.add(listener);
        listener(authUser);
        return () => listeners.delete(listener);
    }),
    useDbData,
    useDbPaths: (paths) => {
        const values = Object.fromEntries(paths.map((path) => [path, useDbData(path)?.[0]]));
        return {values, loading: Object.values(values).includes(undefined)};
    },
    getSignedInUserId: vi.fn(),
    signOut: vi.fn(),
    signInWithEmail: vi.fn(),
    signInWithGoogle: vi.fn(),
    createUserAccountWithEmail: vi.fn(),
    sendPasswordRecoveryEmail: vi.fn(),
    addNewUser: vi.fn(),
    updateUser: vi.fn(),
    findUserId: vi.fn(),
    addNewDependent: vi.fn(),
    updateDependent: vi.fn(),
    deleteDependent: vi.fn(),
    getNewDependentKey: vi.fn(),
    saveAccess: vi.fn(),
    removeAccess: vi.fn(),
    addNotification: vi.fn(),
    markNotificationsRead: vi.fn(),
    uploadFile: vi.fn(),
    isAuthenticatedThroughThirdParty: vi.fn((user) =>
        (user.providerData || []).some((provider) => provider.providerId !== "password")),
};

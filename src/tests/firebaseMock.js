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

export const firebaseMock = {
    __setAuthUser,
    __resetAuthUser,
    subscribeToAuth: vi.fn((listener) => {
        listeners.add(listener);
        listener(authUser);
        return () => listeners.delete(listener);
    }),
    useDbData: vi.fn(),
    signOut: vi.fn(),
    signInWithEmail: vi.fn(),
    signInWithGoogle: vi.fn(),
    createUserAccountWithEmail: vi.fn(),
    sendPasswordRecoveryEmail: vi.fn(),
    addNewUser: vi.fn(),
    updateUser: vi.fn(),
    addNewDependent: vi.fn(),
    updateDependent: vi.fn(),
    deleteDependent: vi.fn(),
    getNewDependentKey: vi.fn(),
    addNewClient: vi.fn(),
    addNotification: vi.fn(),
    markNotificationsRead: vi.fn(),
    uploadFile: vi.fn(),
    isAuthenticatedThroughThirdParty: vi.fn((user) =>
        (user.providerData || []).some((provider) => provider.providerId !== "password")),
};

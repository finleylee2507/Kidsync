import React from "react";
import {vi} from "vitest";

// One test-only external boundary, shared by mocks of the direct owning modules.
// Production has no aggregate Firebase facade.
let authUser;
const listeners = new Set();
const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export const __setAuthUser = (nextUser) => {
    authUser = nextUser;
    listeners.forEach((listener) => listener());
};
export const __resetAuthUser = () => {
    authUser = undefined;
};

export const firebaseMock = {
    __setAuthUser,
    __resetAuthUser,
    useAuthState: vi.fn(() => React.useSyncExternalStore(subscribe, () => authUser)),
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
    uploadFile: vi.fn(),
    // Legacy negative-deletion assertions remain test-only; no production deletion export exists.
    deAuthenticateUser: vi.fn(),
    isAuthenticatedThroughThirdParty: vi.fn((user) =>
        (user.providerData || []).some((provider) => provider.providerId !== "password")),
};

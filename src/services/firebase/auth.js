import {
    createUserWithEmailAndPassword, GoogleAuthProvider, sendPasswordResetEmail,
    onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signOut as sdkSignOut,
} from "firebase/auth";
import {auth} from "./client";

export const subscribeToAuth = (onUser) => onAuthStateChanged(auth, onUser);

export const getSignedInUserId = () => auth.currentUser?.uid;

export const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    provider.addScope("email");
    await signInWithPopup(auth, provider);
};

export const createUserAccountWithEmail = async (email, password) => {
    try {
        await createUserWithEmailAndPassword(auth, email, password);
        return [true, null];
    } catch (error) {
        return [false, error];
    }
};

export const signInWithEmail = async (email, password) => {
    try {
        await signInWithEmailAndPassword(auth, email, password);
        return [true, null];
    } catch (error) {
        return [false, error];
    }
};

export const isAuthenticatedThroughThirdParty = (user) => {
    return user.providerData.some((provider) => provider.providerId !== "password");
};

export const signOut = () => sdkSignOut(auth);

export const sendPasswordRecoveryEmail = async (email) => {
    try {
        await sendPasswordResetEmail(auth, email);
        return true;
    } catch {
        return false;
    }
};

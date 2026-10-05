import {signInWithEmail, signInWithGoogle} from "../../../services/firebase/auth";

const EMAIL_ERROR_MESSAGES = {
    "auth/user-not-found": "We do not recognize the email. Please sign up first.",
    "auth/wrong-password": "Wrong password.",
    "auth/invalid-email": "That email address doesn't look right.",
    "auth/user-disabled": "This account has been disabled. Please contact the dev team.",
    "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
    "auth/network-request-failed": "We couldn't reach the server. Check your connection and try again.",
};
const EMAIL_FALLBACK_MESSAGE =
    "We couldn't sign you in. Please check your email and password and try again.";

const GOOGLE_ERROR_MESSAGES = {
    "auth/popup-blocked":
        "Your browser blocked the Google sign-in window. Allow pop-ups for this site and try again.",
    "auth/account-exists-with-different-credential":
        "This email already has a Kidsync account. Please sign in with your email and password.",
    "auth/network-request-failed": "We couldn't reach the server. Check your connection and try again.",
};
const GOOGLE_FALLBACK_MESSAGE = "We couldn't sign you in with Google. Please try again.";

// The user closed or replaced the popup. That is a choice, not an error.
const GOOGLE_CANCEL_CODES = ["auth/popup-closed-by-user", "auth/cancelled-popup-request", "auth/user-cancelled"];

const getErrorCode = (error) => {
    if (error && typeof error.code === "string") {
        return error.code;
    }

    return "";
};

const emailErrorMessage = (error) => {
    return EMAIL_ERROR_MESSAGES[getErrorCode(error)] || EMAIL_FALLBACK_MESSAGE;
};

// Returns null on success, or the text to show.
export const attemptEmailSignIn = async ({email, password}) => {
    try {
        const [isSignedIn, error] = await signInWithEmail(email, password);
        if (isSignedIn) {
            return null;
        }

        return emailErrorMessage(error);
    } catch (error) {
        return emailErrorMessage(error);
    }
};

// Returns null on success, "" when the user cancelled, or the text to show.
export const attemptGoogleSignIn = async () => {
    try {
        await signInWithGoogle();
        return null;
    } catch (error) {
        const code = getErrorCode(error);
        if (GOOGLE_CANCEL_CODES.includes(code)) {
            return "";
        }

        return GOOGLE_ERROR_MESSAGES[code] || GOOGLE_FALLBACK_MESSAGE;
    }
};

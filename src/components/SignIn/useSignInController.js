import {useState} from "react";
import {useSession} from "../../hooks/useSession";
import {attemptEmailSignIn, attemptGoogleSignIn} from "./signInAttempts";
import {getAccountError, getDestination, getProviderNotice, getStatusMessage} from "./signInView";
import {useAccountSync} from "./useAccountSync";

// Everything the sign-in page shows and does. The page redirects when `destination` is set.
// `isPaused` is on while the sample family is created: those accounts are signed in before they have a profile.
export const useSignInController = ({isPaused}) => {
    const {user, profile, profileError} = useSession();
    const [signIn, setSignIn] = useState({method: null, error: ""});

    const isLoadingProfile = Boolean(user) && !isPaused && profile === undefined && !profileError;
    const isReady = Boolean(user) && !isPaused && !isLoadingProfile && !profileError;
    const {sync, pendingTask, retryIfFailed, dismissError, continueAnyway} = useAccountSync({user, profile, isReady});

    const runSignIn = async (method, attempt) => {
        setSignIn({method, error: ""});
        const errorMessage = await attempt();
        setSignIn({method: null, error: errorMessage || ""});

        const isSignedIn = errorMessage === null;

        if (isSignedIn) {
            retryIfFailed();
        }
    };

    const dismissAlert = () => {
        setSignIn((current) => ({...current, error: ""}));
        dismissError();
    };

    return {
        destination: getDestination({user, profile, isReady, sync, pendingTask}),
        pendingSignIn: signIn.method,
        isBusy: isPaused || signIn.method !== null || Boolean(pendingTask),
        hasDataError: Boolean(profileError),
        alertMessage: signIn.error || getAccountError(sync),
        providerNotice: getProviderNotice(sync),
        statusMessage: getStatusMessage({isLoadingProfile, pendingTask}),
        signInWithEmail: (values) => runSignIn("email", () => attemptEmailSignIn(values)),
        signInWithGoogle: () => runSignIn("google", attemptGoogleSignIn),
        dismissAlert,
        continueToKidsync: continueAnyway,
    };
};

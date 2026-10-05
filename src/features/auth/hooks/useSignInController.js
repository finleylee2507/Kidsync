import {useEffect, useRef, useState} from "react";
import {isAuthenticatedThroughThirdParty} from "../../../services/firebase/auth";
import {
    getAccountTask,
    provisionProfile,
    recordThirdPartyProvider,
    startAccountTask,
} from "./accountTasks";
import {attemptEmailSignIn, attemptGoogleSignIn} from "./signInAttempts";

const PROVISION_FAILED_MESSAGE =
    "We couldn't finish setting up your account. Please try signing in again. If it keeps happening, contact the dev team.";
const NO_EMAIL_MESSAGE =
    "Your sign-in account has no email address, so we can't set up a Kidsync profile. Please sign in another way.";
const PROVIDER_UPDATE_FAILED_MESSAGE =
    "We couldn't save your new sign-in provider. Your account is fine and you can keep using Kidsync.";

const SETUP_PENDING_MESSAGE = "Setting up your account...";
const PROVIDER_PENDING_MESSAGE = "Saving your sign-in details...";
const LOADING_ACCOUNT_MESSAGE = "Loading your account...";

// Owns sign-in attempts, first-time profile setup and where to go after sign-in.
// sessionUser: undefined = auth still loading, null = signed out, object = signed in.
// allUsers: undefined = users table still loading, null = table is empty.
// Every async result is checked against the current session before it can
// change the page, so a late write never moves a different (or signed-out) user.
const useSignInController = ({sessionUser, allUsers, dataError = null, onNavigate}) => {
    const user = sessionUser;
    const navigate = onNavigate;

    const [pendingSignIn, setPendingSignIn] = useState(null);
    const [signInError, setSignInError] = useState("");
    const [accountError, setAccountError] = useState("");
    const [providerNotice, setProviderNotice] = useState("");
    const [retryCount, setRetryCount] = useState(0);
    const [pendingTask, setPendingTask] = useState(null);

    const signInLockRef = useRef(false);
    const isMountedRef = useRef(false);
    const currentUserRef = useRef(user);
    const followedTaskRef = useRef(null);
    const navigatedUserRef = useRef(null);
    const failedUidRef = useRef(null);
    const dataErrorRef = useRef(dataError);
    const deferredNavRef = useRef(null);

    useEffect(() => {
        isMountedRef.current = true;

        return () => {
            isMountedRef.current = false;
        };
    }, []);

    // An async result only counts if this page is still mounted and the same
    // auth user is still signed in.
    const isSessionCurrent = (resultUser) => {
        return isMountedRef.current && currentUserRef.current === resultUser;
    };

    const goTo = (path, resultUser) => {
        if (!isSessionCurrent(resultUser)) {
            return;
        }

        if (navigatedUserRef.current === resultUser) {
            return;
        }

        // Never navigate through a users read error. Go once the data recovers.
        if (dataErrorRef.current) {
            deferredNavRef.current = {user: resultUser, path};
            return;
        }

        navigatedUserRef.current = resultUser;
        navigate(path);
    };

    const followTask = (entry, resultUser) => {
        const followed = followedTaskRef.current;
        if (followed && followed.promise === entry.promise && followed.user === resultUser) {
            return;
        }

        followedTaskRef.current = {promise: entry.promise, user: resultUser};
        setPendingTask(entry);

        entry.promise.then((isSuccessful) => {
            // Always release the lock, even if the result is stale.
            if (isMountedRef.current) {
                setPendingTask((current) => (current === entry ? null : current));
            }

            if (!isSessionCurrent(resultUser)) {
                return;
            }

            if (entry.kind === "provision") {
                if (isSuccessful) {
                    goTo("setup", resultUser);
                } else {
                    failedUidRef.current = resultUser.uid;
                    setAccountError(PROVISION_FAILED_MESSAGE);
                }

                return;
            }

            if (isSuccessful) {
                goTo("home", resultUser);
                return;
            }

            // Not worth blocking the user, but a toast would be lost when the
            // route changes. Show it here and let the user continue.
            failedUidRef.current = resultUser.uid;
            setProviderNotice(PROVIDER_UPDATE_FAILED_MESSAGE);
        });
    };

    useEffect(() => {
        currentUserRef.current = user;
        dataErrorRef.current = dataError;

        if (!user) {
            failedUidRef.current = null;
            deferredNavRef.current = null;
            setPendingTask(null);
            setAccountError("");
            setProviderNotice("");
            return;
        }

        if (failedUidRef.current !== null && failedUidRef.current !== user.uid) {
            failedUidRef.current = null;
        }

        // Wait for auth and the users table. null means the table is empty.
        if (dataError || allUsers === undefined) {
            return;
        }

        // A write finished during a read error. Use its result, do not write again.
        const deferredNav = deferredNavRef.current;
        if (deferredNav && deferredNav.user === user) {
            deferredNavRef.current = null;
            goTo(deferredNav.path, user);
            return;
        }

        if (failedUidRef.current === user.uid) {
            return;
        }

        // Let an in-flight write finish before reading the record it is writing.
        const inFlight = getAccountTask(user.uid);
        if (inFlight) {
            followTask(inFlight, user);
            return;
        }

        const record = allUsers ? allUsers[user.uid] : undefined;

        if (!record) {
            if (!user.email) {
                failedUidRef.current = user.uid;
                setAccountError(NO_EMAIL_MESSAGE);
                return;
            }

            followTask(startAccountTask(user.uid, "provision", () => provisionProfile(user)), user);
            return;
        }

        if (!record.isProfileCompleted) {
            goTo("setup", user);
            return;
        }

        if (isAuthenticatedThroughThirdParty(user) && !record.isThirdParty) {
            followTask(startAccountTask(user.uid, "provider", () => recordThirdPartyProvider(user, record)), user);
            return;
        }

        goTo("home", user);
    }, [user, allUsers, dataError, retryCount]);

    // A fresh sign-in may retry a failed setup. The auth listener drives what happens next.
    const allowAccountRetry = () => {
        failedUidRef.current = null;
        setAccountError("");
        setProviderNotice("");
        setRetryCount((count) => count + 1);
    };

    const runSignIn = async (method, signIn) => {
        if (signInLockRef.current || pendingTask !== null) {
            return;
        }

        signInLockRef.current = true;
        setPendingSignIn(method);
        setSignInError("");

        try {
            const errorMessage = await signIn();

            if (!isMountedRef.current) {
                return;
            }

            if (errorMessage) {
                setSignInError(errorMessage);
            } else if (errorMessage === null) {
                allowAccountRetry();
            }
        } finally {
            signInLockRef.current = false;

            if (isMountedRef.current) {
                setPendingSignIn(null);
            }
        }
    };

    const isWaitingForAccount = Boolean(user) && allUsers === undefined && !dataError;

    let statusMessage = "";
    if (pendingTask && pendingTask.kind === "provision") {
        statusMessage = SETUP_PENDING_MESSAGE;
    } else if (pendingTask) {
        statusMessage = PROVIDER_PENDING_MESSAGE;
    } else if (isWaitingForAccount) {
        statusMessage = LOADING_ACCOUNT_MESSAGE;
    }

    return {
        pendingSignIn,
        isBusy: pendingSignIn !== null || pendingTask !== null,
        hasDataError: Boolean(dataError),
        alertMessage: signInError || accountError,
        providerNotice,
        statusMessage,
        signInWithEmail: (values) => runSignIn("email", () => attemptEmailSignIn(values)),
        signInWithGoogle: () => runSignIn("google", attemptGoogleSignIn),
        dismissAlert: () => {
            setSignInError("");
            setAccountError("");
        },
        continueToKidsync: () => goTo("home", currentUserRef.current),
    };
};

export default useSignInController;

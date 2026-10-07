import {useEffect, useState} from "react";
import {useSession} from "../../../hooks/useSession";
import {isAuthenticatedThroughThirdParty} from "../../../services/firebase/auth";
import {paths} from "../../../routes/paths";
import {getAccountTask, provisionProfile, recordThirdPartyProvider, startAccountTask} from "./accountTasks";
import {attemptEmailSignIn, attemptGoogleSignIn} from "./signInAttempts";

const PROVISION_FAILED_MESSAGE =
    "We couldn't finish setting up your account. Please try signing in again. If it keeps happening, contact the dev team.";
const NO_EMAIL_MESSAGE =
    "Your sign-in account has no email address, so we can't set up a Kidsync profile. Please sign in another way.";
const PROVIDER_UPDATE_FAILED_MESSAGE =
    "We couldn't save your new sign-in provider. Your account is fine and you can keep using Kidsync.";

// Handles the sign-in buttons and, once signed in, creates or updates the users record.
// The page redirects when `destination` is set.
const useSignInController = () => {
    const {user, allUsers, usersError} = useSession();
    const [signIn, setSignIn] = useState({method: null, error: ""});
    const [account, setAccount] = useState(null);
    const record = allUsers?.[user?.uid];
    const ready = Boolean(user) && allUsers !== undefined && !usersError;
    const accountForUser = account?.user === user ? account : null;
    const needsProviderUpdate = ready && record?.isProfileCompleted
        && isAuthenticatedThroughThirdParty(user) && !record.isThirdParty;

    // Pick up a write that's already running (e.g. after a remount).
    const sharedTask = ready ? getAccountTask(user.uid) : null;
    const pendingTask = accountForUser?.status === "pending" ? accountForUser.task : sharedTask;

    useEffect(() => {
        if (!user) {
            setAccount(null);
            return;
        }
        if (!ready || accountForUser) {
            return;
        }

        // StrictMode can run this twice, so check for a running write again.
        let task = getAccountTask(user.uid);
        if (!task) {
            if (!record) {
                if (!user.email) {
                    setAccount({user, status: "missing-email"});
                    return;
                }
                task = startAccountTask(user.uid, "provision", () => provisionProfile(user));
            } else if (needsProviderUpdate) {
                task = startAccountTask(user.uid, "provider", () => recordThirdPartyProvider(user, record));
            } else {
                return;
            }
        }

        setAccount({user, task, status: "pending"});
        task.promise.then((succeeded) => {
            setAccount((current) => {
                // Ignore results from an older attempt.
                if (current?.user !== user || current.task !== task) {
                    return current;
                }
                return {...current, status: succeeded ? "success" : "failed"};
            });
        });
    }, [user, ready, record, needsProviderUpdate, accountForUser]);

    const runSignIn = async (method, attempt) => {
        setSignIn({method, error: ""});
        const message = await attempt();
        setSignIn({method: null, error: message || ""});

        // A new successful sign-in retries a failed setup.
        if (message === null) {
            setAccount((current) => {
                if (current?.status === "failed" || current?.status === "missing-email") {
                    return null;
                }
                return current;
            });
        }
    };

    let accountError = "";
    let providerNotice = "";
    if (accountForUser?.status === "missing-email" && !accountForUser.dismissed) {
        accountError = NO_EMAIL_MESSAGE;
    }
    if (accountForUser?.status === "failed") {
        if (accountForUser.task.kind === "provider") {
            providerNotice = PROVIDER_UPDATE_FAILED_MESSAGE;
        } else if (!accountForUser.dismissed) {
            accountError = PROVISION_FAILED_MESSAGE;
        }
    }

    let statusMessage = "";
    if (pendingTask) {
        statusMessage = pendingTask.kind === "provision"
            ? "Setting up your account..." : "Saving your sign-in details...";
    } else if (user && allUsers === undefined && !usersError) {
        statusMessage = "Loading your account...";
    }

    let destination = null;
    if (ready && !pendingTask) {
        if (accountForUser?.status === "success") {
            destination = accountForUser.task.kind === "provision" ? paths.accountSetup : paths.home;
        } else if (accountForUser?.continued) {
            destination = paths.home;
        } else if (!accountForUser && record) {
            if (!record.isProfileCompleted) {
                destination = paths.accountSetup;
            } else if (!needsProviderUpdate) {
                destination = paths.home;
            }
        }
    }

    return {
        destination,
        pendingSignIn: signIn.method,
        isBusy: signIn.method !== null || Boolean(pendingTask),
        hasDataError: Boolean(usersError),
        alertMessage: signIn.error || accountError,
        providerNotice,
        statusMessage,
        signInWithEmail: (values) => runSignIn("email", () => attemptEmailSignIn(values)),
        signInWithGoogle: () => runSignIn("google", attemptGoogleSignIn),
        dismissAlert: () => {
            setSignIn((current) => ({...current, error: ""}));
            setAccount((current) => (current ? {...current, dismissed: true} : current));
        },
        continueToKidsync: () => setAccount((current) => ({...current, continued: true})),
    };
};

export default useSignInController;

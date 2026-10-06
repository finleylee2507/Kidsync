import {useEffect, useState} from "react";
import {isAuthenticatedThroughThirdParty} from "../../../services/firebase/auth";
import {getAccountTask, provisionProfile, recordThirdPartyProvider, startAccountTask} from "./accountTasks";
import {attemptEmailSignIn, attemptGoogleSignIn} from "./signInAttempts";

const PROVISION_FAILED_MESSAGE =
    "We couldn't finish setting up your account. Please try signing in again. If it keeps happening, contact the dev team.";
const NO_EMAIL_MESSAGE =
    "Your sign-in account has no email address, so we can't set up a Kidsync profile. Please sign in another way.";
const PROVIDER_UPDATE_FAILED_MESSAGE =
    "We couldn't save your new sign-in provider. Your account is fine and you can keep using Kidsync.";

// Button requests and account setup have separate jobs. Neither one navigates;
// the page chooses its destination from the current session and account result.
const useSignInController = ({user, allUsers, dataError = null}) => {
    const [signIn, setSignIn] = useState({method: null, error: ""});
    const [account, setAccount] = useState(null);
    const record = allUsers?.[user?.uid];
    const ready = Boolean(user) && allUsers !== undefined && !dataError;
    const accountForUser = account?.user === user ? account : null;
    const needsProviderUpdate = ready && record?.isProfileCompleted
        && isAuthenticatedThroughThirdParty(user) && !record.isThirdParty;

    // A remounted page can join a write that the previous page already started.
    const sharedTask = ready ? getAccountTask(user.uid) : null;
    const pendingTask = accountForUser?.status === "pending" ? accountForUser.task : sharedTask;

    useEffect(() => {
        // Signing out clears this screen's result, not the shared in-flight write.
        if (!user) {
            setAccount(null);
            return;
        }
        // Wait for account data. Keep this attempt's result until the user retries.
        if (!ready || accountForUser) {
            return;
        }

        // Recheck shared work here: React may replay the effect without another render.
        let task = getAccountTask(user.uid);
        if (!task) {
            if (!record) {
                // A profile cannot be created without its email-directory entry.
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
                // A late result must not replace another user's or a newer attempt's result.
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

        // Only a successful sign-in retries account work; closing Google's popup does not.
        if (message === null) {
            setAccount((current) => current?.status === "failed" || current?.status === "missing-email"
                ? null : current);
        }
    };

    let accountError = "";
    let providerNotice = "";
    // Dismissing an error hides its message but does not restart a failed write.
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
    } else if (user && allUsers === undefined && !dataError) {
        statusMessage = "Loading your account...";
    }

    let destination = null;
    // A read error pauses navigation, but the completed write remains in account state.
    if (ready && !pendingTask) {
        if (accountForUser?.status === "success") {
            destination = accountForUser.task.kind === "provision" ? "setup" : "home";
        } else if (accountForUser?.continued) {
            destination = "home";
        } else if (!accountForUser && record) {
            if (!record.isProfileCompleted) {
                destination = "setup";
            } else if (!needsProviderUpdate) {
                destination = "home";
            }
        }
    }

    return {
        destination,
        pendingSignIn: signIn.method,
        isBusy: signIn.method !== null || Boolean(pendingTask),
        hasDataError: Boolean(dataError),
        alertMessage: signIn.error || accountError,
        providerNotice,
        statusMessage,
        signInWithEmail: (values) => runSignIn("email", () => attemptEmailSignIn(values)),
        signInWithGoogle: () => runSignIn("google", attemptGoogleSignIn),
        dismissAlert: () => {
            setSignIn((current) => ({...current, error: ""}));
            setAccount((current) => current ? {...current, dismissed: true} : current);
        },
        continueToKidsync: () => setAccount((current) => ({...current, continued: true})),
    };
};

export default useSignInController;

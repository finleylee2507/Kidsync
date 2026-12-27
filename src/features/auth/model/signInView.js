import {paths} from "../../../routes/paths";
import {needsProviderUpdate} from "./accountTasks";

const PROVISION_FAILED_MESSAGE =
    "We couldn't finish setting up your account. Please try signing in again.";
const NO_EMAIL_MESSAGE =
    "Your sign-in account has no email address, so we can't set up a Kidsync profile. Please sign in another way.";
const PROVIDER_UPDATE_FAILED_MESSAGE =
    "We couldn't save your new sign-in provider. Your account is fine and you can keep using Kidsync.";

const PENDING_MESSAGES = {
    provision: "Setting up your account...",
    provider: "Saving your sign-in details...",
};

const hasFailed = (sync, kind) => sync?.status === "failed" && sync.task.kind === kind;

export const getAccountError = (sync) => {
    if (sync?.isDismissed) {
        return "";
    }

    if (sync?.status === "missing-email") {
        return NO_EMAIL_MESSAGE;
    }

    return hasFailed(sync, "provision") ? PROVISION_FAILED_MESSAGE : "";
};

export const getProviderNotice = (sync) => hasFailed(sync, "provider") ? PROVIDER_UPDATE_FAILED_MESSAGE : "";

export const getStatusMessage = ({isLoadingProfile, pendingTask}) => {
    if (pendingTask) {
        return PENDING_MESSAGES[pendingTask.kind];
    }

    return isLoadingProfile ? "Loading your account..." : "";
};

// Where to go once signed in. null means stay on the sign-in page.
export const getDestination = ({user, profile, isReady, sync, pendingTask}) => {
    if (!isReady || pendingTask) {
        return null;
    }

    if (sync?.status === "success") {
        return sync.task.kind === "provision" ? paths.accountSetup : paths.home;
    }

    if (sync?.isContinued) {
        return paths.home;
    }

    const isStillSettingUp = Boolean(sync) || !profile;

    if (isStillSettingUp) {
        return null;
    }

    if (!profile.isProfileCompleted) {
        return paths.accountSetup;
    }

    return needsProviderUpdate(user, profile) ? null : paths.home;
};

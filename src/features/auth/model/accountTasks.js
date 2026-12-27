import {addNewUser, updateUser} from "../../../services/firebase/accounts";
import {isAuthenticatedThroughThirdParty} from "../../../services/firebase/auth";
import {toEmailKey} from "../../account/model/emailLookup";

// Account writes in progress, by uid. Kept outside React so a remount
// (or StrictMode's double effect) doesn't start the same write twice.
const accountTasks = new Map();

export const getAccountTask = (uid) => {
    return accountTasks.get(uid);
};

const startAccountTask = (uid, kind, runTask) => {
    const promise = Promise.resolve()
        .then(runTask)
        .then((result) => result === true)
        .catch(() => false)
        .finally(() => {
            accountTasks.delete(uid);
        });

    const entry = {kind, promise};
    accountTasks.set(uid, entry);

    return entry;
};

const provisionProfile = (user) => {
    const isThirdParty = isAuthenticatedThroughThirdParty(user);
    const newUser = {
        displayName: isThirdParty ? user.displayName || "" : "",
        email: user.email,
        providerPhotoURL: isThirdParty ? user.photoURL : "",
        phoneNumber: "",
        id: user.uid,
        isThirdParty: isThirdParty,
    };

    return addNewUser(newUser, toEmailKey(user.email), user.uid);
};

// Existing email/password user signing in with Google for the first time.
const recordThirdPartyProvider = (user, profile) => {
    const providerFields = {
        isThirdParty: true,
        providerPhotoURL: user.photoURL,
        profilePic: profile.profilePic === "N/A" ? user.photoURL : profile.profilePic,
    };

    return updateUser(providerFields, user.uid);
};

export const needsProviderUpdate = (user, profile) => {
    const isNewToThirdParty = isAuthenticatedThroughThirdParty(user) && !profile.isThirdParty;

    return Boolean(profile.isProfileCompleted) && isNewToThirdParty;
};

// Returns null when the account is already up to date.
export const startNeededTask = (user, profile) => {
    if (!profile) {
        return startAccountTask(user.uid, "provision", () => provisionProfile(user));
    }

    if (needsProviderUpdate(user, profile)) {
        return startAccountTask(user.uid, "provider", () => recordThirdPartyProvider(user, profile));
    }

    return null;
};

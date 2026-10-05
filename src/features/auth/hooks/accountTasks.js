import {addNewUser, updateUser} from "../../../services/firebase/accounts";
import {isAuthenticatedThroughThirdParty} from "../../../services/firebase/auth";
import {fromEmailToDbString} from "../../account/model/emailLookup";

// One account write (profile add or provider update) per UID at a time.
// It lives at module level, outside any component, so StrictMode double
// effects and real remounts reuse the same write. Callers check
// getAccountTask(uid) first.
const accountTasks = new Map();

export const getAccountTask = (uid) => {
    return accountTasks.get(uid);
};

export const startAccountTask = (uid, kind, runTask) => {
    // The promise always settles to true/false, so callers never see a rejection.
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

// Create the first users/emailToID record for a newly signed-in account.
export const provisionProfile = async (user) => {
    const isThirdParty = isAuthenticatedThroughThirdParty(user);
    const newUser = {
        displayName: isThirdParty ? user.displayName : "",
        email: user.email,
        providerPhotoURL: isThirdParty ? user.photoURL : "",
        phoneNumber: "",
        id: user.uid,
        isThirdParty: isThirdParty,
    };

    const dbString = await fromEmailToDbString(user.email);

    return addNewUser(newUser, dbString, user.uid);
};

// The user signed in with a new provider (for example Google) using an email we already know.
export const recordThirdPartyProvider = (user, record) => {
    const updatedUser = {
        ...record,
        isThirdParty: true,
        providerPhotoURL: user.photoURL,
        profilePic: record.profilePic === "N/A" ? user.photoURL : record.profilePic,
    };

    return updateUser(updatedUser, user.uid);
};

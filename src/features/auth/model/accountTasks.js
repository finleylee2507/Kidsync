import {addNewUser, updateUser} from "../../../services/firebase/accounts";
import {isAuthenticatedThroughThirdParty} from "../../../services/firebase/auth";
import {hashEmail} from "../../account/model/emailLookup";

// Account writes in progress, by uid. Kept outside React so a remount
// (or StrictMode's double effect) doesn't start the same write twice.
const accountTasks = new Map();

export const getAccountTask = (uid) => {
    return accountTasks.get(uid);
};

export const startAccountTask = (uid, kind, runTask) => {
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

export const provisionProfile = async (user) => {
    const isThirdParty = isAuthenticatedThroughThirdParty(user);
    const newUser = {
        displayName: isThirdParty ? user.displayName || "" : "",
        email: user.email,
        providerPhotoURL: isThirdParty ? user.photoURL : "",
        phoneNumber: "",
        id: user.uid,
        isThirdParty: isThirdParty,
    };

    const emailHash = await hashEmail(user.email);

    return addNewUser(newUser, emailHash, user.uid);
};

// Existing email/password user signing in with Google for the first time.
export const recordThirdPartyProvider = (user, record) => {
    const updatedUser = {
        ...record,
        isThirdParty: true,
        providerPhotoURL: user.photoURL,
        profilePic: record.profilePic === "N/A" ? user.photoURL : record.profilePic,
    };

    return updateUser(updatedUser, user.uid);
};

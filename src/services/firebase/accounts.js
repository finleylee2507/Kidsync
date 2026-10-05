import {ref, set, update} from "firebase/database";
import {database} from "./client";

// Preserve the legacy two-write contract; atomic profile/index creation is separate work.
export const addNewUser = async (newUser, emailHash, uid) => {
    let profileWritten = false;
    let indexWritten = false;
    try {
        await set(ref(database, `users/${uid}`), newUser);
        profileWritten = true;
    } catch {
        profileWritten = false;
    }
    try {
        await set(ref(database, `emailToID/${emailHash}`), uid);
        indexWritten = true;
    } catch {
        indexWritten = false;
    }
    return profileWritten && indexWritten;
};

export const updateUser = async (newUser, uid) => {
    try {
        await update(ref(database, `users/${uid}`), newUser);
        return true;
    } catch {
        return false;
    }
};

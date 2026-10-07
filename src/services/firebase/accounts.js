import {ref, set, update} from "firebase/database";
import {database} from "./client";

export const addNewUser = async (newUser, emailHash, uid) => {
    try {
        await set(ref(database, `users/${uid}`), newUser);
        await set(ref(database, `emailToID/${emailHash}`), uid);
        return true;
    } catch {
        return false;
    }
};

export const updateUser = async (newUser, uid) => {
    try {
        await update(ref(database, `users/${uid}`), newUser);
        return true;
    } catch {
        return false;
    }
};

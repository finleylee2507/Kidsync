import {get, ref, update} from "firebase/database";
import {database} from "./client";
import {saveTogether} from "./writes";

export const addNewUser = (newUser, emailKey, uid) => {
    const changes = {[`userIdByEmail/${emailKey}`]: uid};

    for (const [field, value] of Object.entries(newUser)) {
        changes[`users/${uid}/${field}`] = value;
    }

    return saveTogether(changes);
};

export const updateUser = async (patch, uid) => {
    try {
        await update(ref(database, `users/${uid}`), patch);
        return true;
    } catch {
        return false;
    }
};

// Returns [succeeded, uid]. uid is null when nobody uses this email.
export const findUserId = async (emailKey) => {
    try {
        const snapshot = await get(ref(database, `userIdByEmail/${emailKey}`));
        return [true, snapshot.val()];
    } catch {
        return [false, null];
    }
};

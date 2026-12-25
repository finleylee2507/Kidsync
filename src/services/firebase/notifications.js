import {push, ref, serverTimestamp, update} from "firebase/database";
import {database} from "./client";

export const addNotification = async (uid, notification) => {
    try {
        await push(ref(database, `notifications/${uid}`), {
            ...notification,
            createdAt: serverTimestamp(),
            read: false,
        });
        return true;
    } catch {
        return false;
    }
};

export const markNotificationsRead = async (uid, ids) => {
    const patch = Object.fromEntries(ids.map((id) => [`${id}/read`, true]));

    try {
        await update(ref(database, `notifications/${uid}`), patch);
        return true;
    } catch {
        return false;
    }
};

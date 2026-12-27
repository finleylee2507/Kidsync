import {push, ref, remove, set, update} from "firebase/database";
import {database} from "./client";

export const getNewDependentKey = () => push(ref(database, "dependents")).key;

export const addNewDependent = async (newDependent, updatedUserDependents, did, uid) => {
    try {
        await set(ref(database, `dependents/${did}`), newDependent);
        await update(ref(database, `users/${uid}`), updatedUserDependents);
        return true;
    } catch {
        return false;
    }
};

export const updateDependent = async (newDependent, did) => {
    try {
        await update(ref(database, `dependents/${did}`), newDependent);
        return true;
    } catch {
        return false;
    }
};

export const deleteDependent = async (did) => {
    try {
        await remove(ref(database, `dependents/${did}`));
        return true;
    } catch {
        return false;
    }
};

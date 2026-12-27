import {push, ref, update} from "firebase/database";
import {database} from "./client";
import {saveTogether} from "./writes";

export const getNewDependentKey = () => push(ref(database, "dependents")).key;

export const addNewDependent = (newDependent, did, uid) => saveTogether({
    [`dependents/${did}`]: newDependent,
    [`users/${uid}/dependents/${did}`]: true,
});

export const updateDependent = async (newDependent, did) => {
    try {
        await update(ref(database, `dependents/${did}`), newDependent);
        return true;
    } catch {
        return false;
    }
};

export const deleteDependent = ({id, creator, caretakers}) => {
    const changes = {
        [`dependents/${id}`]: null,
        [`users/${creator}/dependents/${id}`]: null,
    };

    for (const caretakerId of Object.keys(caretakers ?? {})) {
        changes[`users/${caretakerId}/clients/${id}`] = null;
        changes[`users/${caretakerId}/currentlyInCare/${id}`] = null;
    }

    return saveTogether(changes);
};

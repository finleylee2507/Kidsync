import {ref, update} from "firebase/database";
import {database} from "./client";

// Keys are full paths; null deletes. Firebase saves all of them or none.
export const saveTogether = async (changes) => {
    try {
        await update(ref(database), changes);
        return true;
    } catch {
        return false;
    }
};

import {ref, update} from "firebase/database";
import {database} from "./client";

// Grant records are still mirrored sequentially. Schema/atomic-write changes follow later.
export const addNewClient = async (updatedUserClients, updatedDependentCaretakers, cid, did) => {
    try {
        await update(ref(database, `users/${cid}`), updatedUserClients);
        await update(ref(database, `dependents/${did}`), updatedDependentCaretakers);
        return true;
    } catch {
        return false;
    }
};

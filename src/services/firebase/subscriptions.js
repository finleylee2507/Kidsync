import {onValue, ref} from "firebase/database";
import {database} from "./client";

export const subscribeToData = (path, onData, onError) =>
    onValue(ref(database, path), (snapshot) => onData(snapshot.val()), onError);

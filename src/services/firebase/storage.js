import {getDownloadURL, ref, uploadBytes} from "firebase/storage";
import {storage} from "./client";

// Preserve the current path and result contract; scoped filenames/authorization are separate work.
export const uploadFile = async (file, directory) => {
    const reference = ref(storage, `${directory}/${file.name}`);
    try {
        await uploadBytes(reference, file);
        return [true, await getDownloadURL(reference)];
    } catch {
        return [false, ""];
    }
};

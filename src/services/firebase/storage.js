import {getDownloadURL, ref, uploadBytes} from "firebase/storage";
import {storage} from "./client";

export const uploadFile = async (file, uid) => {
    // The random part keeps two files with the same name apart.
    const reference = ref(storage, `user-files/${uid}/${crypto.randomUUID()}/${file.name}`);

    try {
        await uploadBytes(reference, file);
        return [true, await getDownloadURL(reference)];
    } catch {
        return [false, ""];
    }
};

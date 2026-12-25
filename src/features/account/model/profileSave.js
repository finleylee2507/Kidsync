import {uploadFile} from "../../../services/firebase/storage";
import {joinDisplayName} from "./profileName";

// Keeps the current picture if nothing was picked or the upload fails.
export const uploadProfilePicture = async (file, currentPicture) => {
    if (!file) {
        return {picture: currentPicture, uploadFailed: false};
    }

    const [uploaded, link] = await uploadFile(file, "user-profile-pictures");

    if (uploaded) {
        return {picture: link, uploadFailed: false};
    }

    return {picture: currentPicture, uploadFailed: true};
};

export const toUserUpdate = (values, picture) => ({
    displayName: joinDisplayName(values.firstName, values.lastName),
    email: values.email,
    // "+1 (555) 123-4567" -> "15551234567"
    phoneNumber: values.phoneNumber.replace(/[+\s()-]/g, ""),
    displayedPhoneNumber: values.phoneNumber,
    isProfileCompleted: true,
    profilePic: picture,
});

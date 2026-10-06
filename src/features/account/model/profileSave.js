import {uploadFile} from "../../../services/firebase/storage";
import {joinDisplayName} from "./profileName";

const PICTURE_TYPES = ["image/gif", "image/jpeg", "image/png"];

// Uploads a newly chosen picture.
// Keeps `currentPicture` when no picture was chosen or when the upload fails.
export const uploadProfilePicture = async (file, currentPicture) => {
    if (!file || !PICTURE_TYPES.includes(file.type)) {
        return {picture: currentPicture, uploadFailed: false};
    }

    const [uploaded, link] = await uploadFile(file, "user-profile-pictures");

    if (uploaded) {
        return {picture: link, uploadFailed: false};
    }

    return {picture: currentPicture, uploadFailed: true};
};

// The users-record fields saved by both Account Setup and Edit Profile.
export const toUserUpdate = (values, picture) => ({
    displayName: joinDisplayName(values.firstName, values.lastName),
    email: values.email,
    // Digits only for the database: "+1 (555) 123-4567" becomes "15551234567".
    phoneNumber: values.phoneNumber.replace(/[+\s()-]/g, ""),
    displayedPhoneNumber: values.phoneNumber,
    isProfileCompleted: true,
    profilePic: picture,
});

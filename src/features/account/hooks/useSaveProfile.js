import {useRef, useState} from "react";
import {toast} from "react-toastify";
import {updateUser} from "../../../services/firebase/accounts";
import {uploadFile} from "../../../services/firebase/storage";
import {joinDisplayName} from "../model/profileName";
import {useMountedRef} from "../../../hooks/useMountedRef";

const ACCEPTED_PICTURE_TYPES = ["image/gif", "image/jpeg", "image/png"];

// Upload a new picture if one was chosen. A failed or rejected upload keeps the current picture.
const resolveProfilePic = async (picture, currentPic) => {
    if (!picture || !ACCEPTED_PICTURE_TYPES.includes(picture.type)) {
        return currentPic;
    }

    let isUploadSuccessful = false;
    let uploadedLink = "";
    try {
        [isUploadSuccessful, uploadedLink] = await uploadFile(picture, "user-profile-pictures");
    } catch (error) {
        isUploadSuccessful = false;
    }

    if (isUploadSuccessful) {
        return uploadedLink;
    }

    toast.error("Error during profile picture upload.⚠️Proceeding without failing.");

    return currentPic;
};

const saveUser = async (updatedUser, uid) => {
    try {
        return await updateUser(updatedUser, uid);
    } catch (error) {
        return false;
    }
};

// Saves the profile draft once at a time. Goes home only when updateUser resolves true.
const useSaveProfile = ({user, onSaved}) => {
    const mounted = useMountedRef();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const isSubmittingRef = useRef(false);

    const saveProfile = async (values, savedRecord) => {
        if (isSubmittingRef.current) {
            return;
        }

        isSubmittingRef.current = true;
        setIsSubmitting(true);

        const toastId = toast.loading("We're editing your profile... Please wait.");
        const currentPic = savedRecord ? savedRecord.profilePic : undefined;
        const profilePic = await resolveProfilePic(values.profilePic, currentPic);
        if (!mounted.current) {
            toast.dismiss(toastId);
            return;
        }

        const updatedUser = {
            displayName: joinDisplayName(values.firstName, values.lastName),
            email: values.email,
            phoneNumber: values.phoneNumber.replace(/[+\s()-]/g, ""),
            isProfileCompleted: true,
            profilePic,
            displayedPhoneNumber: values.phoneNumber,
        };

        const result = await saveUser(updatedUser, user.uid);

        isSubmittingRef.current = false;
        if (mounted.current) {
            setIsSubmitting(false);
        }

        if (result === true) {
            toast.update(toastId, {
                render: "Successfully updated profile!",
                type: toast.TYPE.SUCCESS,
                isLoading: false,
                autoClose: 2000,
                closeButton: true,
                closeOnClick: true,
            });
            if (mounted.current) {
                onSaved();
            }
            return;
        }

        toast.update(toastId, {
            render: "Hmm... Something went wrong. 😢 Please try again or contact the dev team!",
            type: toast.TYPE.ERROR,
            isLoading: false,
            autoClose: 2000,
            closeButton: true,
            closeOnClick: true,
        });
    };

    return {isSubmitting, saveProfile};
};

export default useSaveProfile;

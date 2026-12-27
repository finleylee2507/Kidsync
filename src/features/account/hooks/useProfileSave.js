import {useId, useState} from "react";
import {useNavigate} from "react-router-dom";
import {toast} from "react-toastify";
import {useMountedRef} from "../../../hooks/useMountedRef";
import {paths} from "../../../routes/paths";
import {updateUser} from "../../../services/firebase/accounts";
import {finishSavingToast, showSavingToast} from "../../../utils/savingToast";
import {toUserUpdate, uploadProfilePicture} from "../model/profileSave";

// Saves the profile form and goes Home. `messages` has the texts for "saved" and "uploadFailed".
export const useProfileSave = ({userId, currentPicture, messages}) => {
    const navigate = useNavigate();
    const mounted = useMountedRef();
    const toastId = useId();
    const [isSaving, setIsSaving] = useState(false);

    const save = async (values) => {
        setIsSaving(true);
        showSavingToast(toastId, "Saving profile...");

        const {picture, uploadFailed} = await uploadProfilePicture(values.profilePic, currentPicture, userId);
        const hasLeftDuringUpload = !mounted.current;

        if (hasLeftDuringUpload) {
            toast.dismiss(toastId);
            return;
        }

        const isSaved = await updateUser(toUserUpdate(values, picture), userId);
        setIsSaving(false);

        if (!isSaved) {
            finishSavingToast(toastId, "Something went wrong. Please try again.", toast.TYPE.ERROR);
            return;
        }

        if (uploadFailed) {
            finishSavingToast(toastId, messages.uploadFailed, toast.TYPE.WARNING);
        } else {
            finishSavingToast(toastId, messages.saved, toast.TYPE.SUCCESS);
        }

        // Don't navigate if the user has already moved to another page.
        if (mounted.current) {
            navigate(paths.home);
        }
    };

    return {save, isSaving};
};

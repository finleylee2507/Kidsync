import {useRef, useState} from "react";
import {toast} from "react-toastify";
import {updateUser} from "../../../services/firebase/accounts";
import {uploadFile} from "../../../services/firebase/storage";
import {useMountedRef} from "../../../hooks/useMountedRef";
import {joinDisplayName} from "../model/profileName";

const PICTURE_TYPES = ["image/gif", "image/jpeg", "image/png"];

const useCreateProfile = ({user, onSaved}) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const pending = useRef(false);
    const mounted = useMountedRef();

    const createProfile = async (values) => {
        if (pending.current) {
            return;
        }
        pending.current = true;
        setIsSubmitting(true);
        const id = toast.loading("We're creating your profile... Please wait.");
        let picture = user.photoURL || "N/A";

        if (values.profilePic && PICTURE_TYPES.includes(values.profilePic.type)) {
            let uploaded = false;
            let link;
            try {
                [uploaded, link] = await uploadFile(values.profilePic, "user-profile-pictures");
            } catch {
                uploaded = false;
            }
            if (uploaded) {
                picture = link;
            } else if (user.photoURL) {
                toast.error("Something went wrong during picture upload.⚠️ We'll use your picture from your sign in provider instead.");
            } else {
                toast.error("Error during profile picture upload.⚠️Proceeding without failing.");
            }
        }
        if (!mounted.current) {
            toast.dismiss(id);
            return;
        }

        let succeeded = false;
        try {
            succeeded = await updateUser({
                displayName: joinDisplayName(values.firstName, values.lastName),
                email: values.email,
                phoneNumber: values.phoneNumber.replace(/[+\s()-]/g, ""),
                displayedPhoneNumber: values.phoneNumber,
                isProfileCompleted: true,
                profilePic: picture,
            }, user.uid);
        } catch {
            succeeded = false;
        }
        pending.current = false;
        if (mounted.current) {
            setIsSubmitting(false);
        }

        toast.update(id, {
            render: succeeded === true ? "Successfully created profile! Welcome to Kidsync! 😊"
                : "Hmm... Something went wrong. 😢 Please try again or contact the dev team!",
            type: succeeded === true ? toast.TYPE.SUCCESS : toast.TYPE.ERROR,
            isLoading: false,
            autoClose: 2000,
            closeButton: true,
            closeOnClick: true,
        });
        if (succeeded === true && mounted.current) {
            onSaved();
        }
    };

    return {isSubmitting, createProfile};
};

export default useCreateProfile;

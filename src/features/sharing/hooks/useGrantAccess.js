import {useState} from "react";
import {toast} from "react-toastify";
import {useSession} from "../../../hooks/useSession";
import {addNotification} from "../../../services/firebase/notifications";
import {saveAccess} from "../../../services/firebase/sharing";
import {createNotification} from "../../notifications/model/notifications";
import {toPermissionMap} from "../model/access";
import {validateGrant} from "../model/grantValidation";

export const useGrantAccess = ({dependent}) => {
    const {user, profile} = useSession();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const grant = async (values) => {
        setIsSubmitting(true);
        const {errors, clientId} = await validateGrant({values, user, dependent});

        if (Object.keys(errors).length > 0) {
            setIsSubmitting(false);
            return {success: false, fieldErrors: errors};
        }

        const relationship = values.relationship === "other" ? values.otherRelationship : values.relationship;
        const link = {permissions: toPermissionMap(values.accessGranted), relationship};

        const succeeded = await saveAccess({childId: dependent.id, caretakerId: clientId, link});
        setIsSubmitting(false);

        if (!succeeded) {
            toast.error("Something went wrong. Please try again.");
            return {success: false, fieldErrors: {}};
        }

        toast.success("Profile shared");
        addNotification(clientId, createNotification("shared", profile, dependent));

        return {success: true, fieldErrors: {}};
    };

    return {grant, isSubmitting};
};

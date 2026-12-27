import {useState} from "react";
import {toast} from "react-toastify";
import {useSession} from "../../../hooks/useSession";
import {addNotification} from "../../../services/firebase/notifications";
import {addNewClient} from "../../../services/firebase/sharing";
import {createNotification} from "../../notifications/model/notifications";
import {toList} from "../../../utils/list";
import {validateGrant} from "../model/grantValidation";

export const useGrantAccess = ({dependent, emailToID}) => {
    const {user, profile, allUsers} = useSession();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const grant = async (values) => {
        setIsSubmitting(true);
        const {errors, clientId} = await validateGrant({values, user, allUsers, dependent, emailToID});

        if (Object.keys(errors).length > 0) {
            setIsSubmitting(false);
            return {success: false, fieldErrors: errors};
        }

        const relationship = values.relationship === "other" ? values.otherRelationship : values.relationship;
        const link = {permissions: values.accessGranted, relationship};
        const clients = [...toList(allUsers[clientId].clients), {...link, id: dependent.id}];
        const caretakers = [...toList(dependent.caretakers), {...link, id: clientId}];

        const succeeded = await addNewClient({clients}, {caretakers}, clientId, dependent.id);
        setIsSubmitting(false);

        if (succeeded) {
            toast.success("Profile shared");
            addNotification(clientId, createNotification("shared", profile, dependent));
        } else {
            toast.error("Something went wrong. Please try again.");
        }

        return {success: succeeded, fieldErrors: {}};
    };

    return {grant, isSubmitting};
};

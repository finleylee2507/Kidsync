import {useState} from "react";
import {toast} from "react-toastify";
import {useSession} from "../../../hooks/useSession";
import {addNewClient} from "../../../services/firebase/sharing";
import {toList} from "../../../utils/list";
import {validateGrant} from "../model/grantValidation";

const useGrantAccess = ({dependent, emailToID}) => {
    const {user, allUsers} = useSession();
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
            toast.success("Successfully granted access!");
        } else {
            toast.error("Hmm...Something went wrong. Please try again or contact the dev team.");
        }

        return {success: succeeded, fieldErrors: {}};
    };

    return {grant, isSubmitting};
};

export default useGrantAccess;

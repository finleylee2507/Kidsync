import {useState} from "react";
import {toast} from "react-toastify";
import {addNewClient} from "../../../services/firebase/sharing";
import {toList} from "../../../utils/list";
import {useMountedRef} from "../../../hooks/useMountedRef";
import {validateGrant} from "../model/grantValidation";

const useGrantAccess = ({user, allUsers, allDependents, emailToIDMapping, dependentId}) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const mounted = useMountedRef();

    const grant = async (values) => {
        setIsSubmitting(true);

        const dependent = allDependents[dependentId];
        const {errors, clientId} = await validateGrant({values, user, allUsers, dependent, mapping: emailToIDMapping});

        // Leaving the page while the email is checked cancels the grant before anything is written.
        if (!mounted.current) {
            return null;
        }

        if (Object.keys(errors).length) {
            setIsSubmitting(false);
            return {success: false, fieldErrors: errors};
        }

        const relationship = values.relationship === "other" ? values.otherRelationship : values.relationship;
        const link = {permissions: values.accessGranted, relationship};
        const clients = [...toList(allUsers[clientId].clients), {...link, id: dependentId}];
        const caretakers = [...toList(dependent.caretakers), {...link, id: clientId}];

        const succeeded = await addNewClient({clients}, {caretakers}, clientId, dependentId);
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

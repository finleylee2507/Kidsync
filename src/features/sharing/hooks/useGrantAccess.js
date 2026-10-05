import {useRef, useState} from "react";
import {toast} from "react-toastify";
import {addNewClient} from "../../../services/firebase/sharing";
import {readStoredList} from "../../../utils/list";
import {useMountedRef} from "../../../hooks/useMountedRef";
import {validateGrant} from "../model/grantValidation";

const useGrantAccess = ({user, allUsers, allDependents, emailToIDMapping, dependentId}) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const pending = useRef(false);
    const mounted = useMountedRef();

    const grant = async (values) => {
        if (pending.current) {
            return null;
        }
        pending.current = true;
        setIsSubmitting(true);
        try {
            const dependent = allDependents?.[dependentId];
            const {errors, clientId} = await validateGrant({values, user, allUsers, dependent, mapping: emailToIDMapping});
            if (!mounted.current) {
                return null;
            }
            if (Object.keys(errors).length) {
                return {success: false, fieldErrors: errors};
            }
            if (!dependent) {
                throw new Error("Profile no longer available");
            }

            const relationship = values.relationship === "other" ? values.otherRelationship : values.relationship;
            const clients = readStoredList(allUsers[clientId].clients, "clients");
            const caretakers = readStoredList(dependent.caretakers, "caretakers");
            const succeeded = await addNewClient(
                {clients: [...clients, {id: dependentId, permissions: values.accessGranted, relationship}]},
                {caretakers: [...caretakers, {id: clientId, permissions: values.accessGranted, relationship}]},
                clientId, dependentId
            );
            if (succeeded !== true) {
                throw new Error("Profile sharing failed");
            }

            toast.success("Successfully granted access!");
            return {success: true, fieldErrors: {}};
        } catch {
            toast.error("Hmm...Something went wrong. Please try again or contact the dev team.");
            return {success: false, fieldErrors: {}};
        } finally {
            pending.current = false;
            if (mounted.current) {
                setIsSubmitting(false);
            }
        }
    };

    return {grant, isSubmitting};
};

export default useGrantAccess;

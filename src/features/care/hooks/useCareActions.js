import {useRef, useState} from "react";
import {toast} from "react-toastify";
import {updateUser} from "../../../services/firebase/accounts";

const useCareActions = ({clientId, currentUser}) => {
    const inCare = Object.values(currentUser.currentlyInCare ?? {});
    const [pending, setPending] = useState(false);
    const pendingRef = useRef(false);

    const save = async (pickup) => {
        if (pendingRef.current) {
            return;
        }
        pendingRef.current = true;
        setPending(true);

        const next = pickup ? [...new Set([...inCare, clientId])] : inCare.filter((id) => id !== clientId);
        try {
            // A care action must not overwrite unrelated live profile fields.
            const succeeded = await updateUser({currentlyInCare: next}, currentUser.id);
            if (succeeded) {
                if (pickup) {
                    toast.success("You've picked up the client. He/she is now in your care.");
                } else {
                    toast.warning("You've dropped off the client. He/she is no longer in your care.");
                }
            } else {
                toast.error("Hmm something went wrong... Please try again or contact the dev team.");
            }
        } catch (error) {
            toast.error("Hmm something went wrong... Please try again or contact the dev team.");
        } finally {
            pendingRef.current = false;
            setPending(false);
        }
    };

    return {
        pending,
        isInCare: inCare.includes(clientId),
        pickUp: () => save(true),
        dropOff: () => save(false),
    };
};

export default useCareActions;

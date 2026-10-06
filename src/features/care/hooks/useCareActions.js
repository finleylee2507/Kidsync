import {useId, useState} from "react";
import {toast} from "react-toastify";
import {updateUser} from "../../../services/firebase/accounts";
import {toList} from "../../../utils/list";

const useCareActions = ({clientId, profile}) => {
    const inCare = toList(profile.currentlyInCare);
    const [pending, setPending] = useState(false);
    const toastId = useId();

    const save = async (pickup) => {
        setPending(true);
        const next = pickup ? [...new Set([...inCare, clientId])] : inCare.filter((id) => id !== clientId);

        // The service returns false on failure and patches only this field.
        const succeeded = await updateUser({currentlyInCare: next}, profile.id);
        setPending(false);

        let message = "Hmm something went wrong... Please try again or contact the dev team.";
        let type = toast.TYPE.ERROR;
        if (succeeded) {
            message = pickup
                ? "You've picked up the client. He/she is now in your care."
                : "You've dropped off the client. He/she is no longer in your care.";
            type = pickup ? toast.TYPE.SUCCESS : toast.TYPE.WARNING;
        }

        if (toast.isActive(toastId)) {
            toast.update(toastId, {render: message, type, autoClose: 2000});
        } else {
            toast(message, {toastId, type});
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

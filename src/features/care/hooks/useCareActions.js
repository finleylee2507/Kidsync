import {useId, useState} from "react";
import {toast} from "react-toastify";
import {updateUser} from "../../../services/firebase/accounts";
import {addNotification} from "../../../services/firebase/notifications";
import {createNotification} from "../../notifications/model/notifications";
import {toList} from "../../../utils/list";

export const useCareActions = ({client, profile}) => {
    const inCare = toList(profile.currentlyInCare);
    const [pending, setPending] = useState(false);
    const toastId = useId();

    const save = async (pickup) => {
        setPending(true);
        const next = pickup ? [...inCare, client.id] : inCare.filter((id) => id !== client.id);
        const succeeded = await updateUser({currentlyInCare: next}, profile.id);
        setPending(false);

        let message = "Something went wrong. Please try again.";
        let type = toast.TYPE.ERROR;
        if (succeeded) {
            const {firstName} = client.basic;
            message = pickup ? `${firstName} is now in your care.` : `${firstName} has been dropped off.`;
            type = toast.TYPE.SUCCESS;
            addNotification(client.creator, createNotification(pickup ? "pickedUp" : "droppedOff", profile, client));
        }

        // Reuse the toast so a retry doesn't leave the old error on screen.
        if (toast.isActive(toastId)) {
            toast.update(toastId, {render: message, type, autoClose: 2000});
        } else {
            toast(message, {toastId, type});
        }
    };

    return {
        pending,
        isInCare: inCare.includes(client.id),
        pickUp: () => save(true),
        dropOff: () => save(false),
    };
};

import {useId, useState} from "react";
import {toast} from "react-toastify";
import {updateUser} from "../../../services/firebase/accounts";
import {addNotification} from "../../../services/firebase/notifications";
import {createNotification} from "../../notifications/model/notifications";

export const useCareActions = ({client, profile}) => {
    const [pending, setPending] = useState(false);
    const toastId = useId();

    // Reuse the toast so a retry doesn't leave the old error on screen.
    const showResult = (message, type) => {
        if (toast.isActive(toastId)) {
            toast.update(toastId, {render: message, type, autoClose: 2000});
            return;
        }

        toast(message, {toastId, type});
    };

    const save = async (pickup) => {
        setPending(true);
        const patch = {[`currentlyInCare/${client.id}`]: pickup ? true : null};
        const succeeded = await updateUser(patch, profile.id);
        setPending(false);

        if (!succeeded) {
            showResult("Something went wrong. Please try again.", toast.TYPE.ERROR);
            return;
        }

        const {firstName} = client.basic;
        const message = pickup ? `${firstName} is now in your care.` : `${firstName} has been dropped off.`;

        showResult(message, toast.TYPE.SUCCESS);
        addNotification(client.creator, createNotification(pickup ? "pickedUp" : "droppedOff", profile, client));
    };

    return {
        pending,
        isInCare: Boolean(profile.currentlyInCare?.[client.id]),
        pickUp: () => save(true),
        dropOff: () => save(false),
    };
};

import {useRef, useState} from "react";
import {toast} from "react-toastify";
import {updateDependent} from "../../../services/firebase/dependents";
import {updateUser} from "../../../services/firebase/accounts";
import {readStoredList} from "../../../utils/list";
import {useMountedRef} from "../../../hooks/useMountedRef";

const FAILURE = "Hmm...Something went wrong. Please try again or contact the dev team.";

const useManageAccess = ({dependent, caretaker, allUsers}) => {
    const [operation, setOperation] = useState(null);
    const pending = useRef(false);
    const mounted = useMountedRef();

    const run = async (name, write, successMessage) => {
        if (pending.current) {
            return false;
        }
        pending.current = true;
        setOperation(name);
        try {
            await write();
            toast.success(successMessage);
            return true;
        } catch {
            toast.error(FAILURE);
            return false;
        } finally {
            pending.current = false;
            if (mounted.current) {
                setOperation(null);
            }
        }
    };

    const updatePermissions = (permissions) => run("update", async () => {
        const clients = readStoredList(allUsers[caretaker.id]?.clients, "clients");
        const caretakers = readStoredList(dependent.caretakers, "caretakers");
        if (!clients.some((item) => item.id === dependent.id)
            || !caretakers.some((item) => item.id === caretaker.id)) {
            throw new Error("Access link is no longer available");
        }

        const nextCaretakers = caretakers.map((item) => item.id === caretaker.id ? {...item, permissions} : item);
        if (await updateDependent({caretakers: nextCaretakers}, dependent.id) !== true) {
            throw new Error("Dependent update failed");
        }
        const nextClients = clients.map((item) => item.id === dependent.id ? {...item, permissions} : item);
        if (await updateUser({clients: nextClients}, caretaker.id) !== true) {
            throw new Error("Caretaker update failed");
        }
    }, "Successfully updated access!");

    const revokeAccess = () => run("terminate", async () => {
        const target = allUsers[caretaker.id];
        const userPatch = {
            clients: readStoredList(target.clients, "clients").filter((item) => item.id !== dependent.id),
            currentlyInCare: readStoredList(target.currentlyInCare, "currentlyInCare").filter((id) => id !== dependent.id),
        };
        const childPatch = {
            caretakers: readStoredList(dependent.caretakers, "caretakers").filter((item) => item.id !== caretaker.id),
        };
        if (await updateUser(userPatch, caretaker.id) !== true) {
            throw new Error("Caretaker update failed");
        }
        if (await updateDependent(childPatch, dependent.id) !== true) {
            throw new Error("Dependent update failed");
        }
    }, "Successfully terminated access!");

    return {updatePermissions, revokeAccess, isUpdating: operation === "update", isTerminating: operation === "terminate"};
};

export default useManageAccess;

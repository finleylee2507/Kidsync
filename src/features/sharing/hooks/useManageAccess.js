import {useState} from "react";
import {toast} from "react-toastify";
import {updateDependent} from "../../../services/firebase/dependents";
import {updateUser} from "../../../services/firebase/accounts";
import {toList} from "../../../utils/list";
import {useSession} from "../../../hooks/useSession";

const useManageAccess = ({dependent, caretaker}) => {
    const {allUsers} = useSession();
    const [operation, setOperation] = useState(null);

    const run = async (name, write, successMessage) => {
        setOperation(name);
        const succeeded = await write();
        setOperation(null);

        if (succeeded) {
            toast.success(successMessage);
        } else {
            toast.error("Hmm...Something went wrong. Please try again or contact the dev team.");
        }

        return succeeded;
    };

    const updatePermissions = (permissions) => run("update", async () => {
        const caretakers = toList(dependent.caretakers)
            .map((item) => item.id === caretaker.id ? {...item, permissions} : item);
        const clients = toList(allUsers[caretaker.id].clients)
            .map((item) => item.id === dependent.id ? {...item, permissions} : item);

        if (!await updateDependent({caretakers}, dependent.id)) {
            return false;
        }

        return updateUser({clients}, caretaker.id);
    }, "Successfully updated access!");

    const revokeAccess = () => run("terminate", async () => {
        const target = allUsers[caretaker.id];
        const userPatch = {
            clients: toList(target.clients).filter((item) => item.id !== dependent.id),
            currentlyInCare: toList(target.currentlyInCare).filter((id) => id !== dependent.id),
        };
        const childPatch = {
            caretakers: toList(dependent.caretakers).filter((item) => item.id !== caretaker.id),
        };

        if (!await updateUser(userPatch, caretaker.id)) {
            return false;
        }

        return updateDependent(childPatch, dependent.id);
    }, "Successfully terminated access!");

    return {updatePermissions, revokeAccess, isUpdating: operation === "update", isTerminating: operation === "terminate"};
};

export default useManageAccess;

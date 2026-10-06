import {useState} from "react";
import {toast} from "react-toastify";
import {deleteDependent} from "../../../services/firebase/dependents";
import {updateUser} from "../../../services/firebase/accounts";
import {toList} from "../../../utils/list";

const useDeleteDependent = ({user, allUsers, allDependents}) => {
    const [isDeleting, setIsDeleting] = useState(false);

    // Writes run one by one and stop at the first failure; the delete is not atomic.
    const removeLinksAndRecord = async (id) => {
        for (const link of toList(allDependents[id].caretakers)) {
            const caretaker = allUsers[link.id];
            const patch = {
                clients: toList(caretaker.clients).filter((client) => client.id !== id),
                currentlyInCare: toList(caretaker.currentlyInCare).filter((childId) => childId !== id),
            };

            if (!await updateUser(patch, link.id)) {
                return false;
            }
        }

        if (!await deleteDependent(id)) {
            return false;
        }

        const dependents = toList(allUsers[user.uid].dependents).filter((childId) => childId !== id);
        return updateUser({dependents}, user.uid);
    };

    const deleteById = async (id) => {
        setIsDeleting(true);
        const succeeded = await removeLinksAndRecord(id);
        setIsDeleting(false);

        if (succeeded) {
            toast.success("Successfully deleted dependent!");
        } else {
            toast.error("Hmm...Something went wrong. Please try again or contact the dev team.");
        }

        return succeeded;
    };

    return {deleteById, isDeleting};
};

export default useDeleteDependent;

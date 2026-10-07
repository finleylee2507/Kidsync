import {useState} from "react";
import {toast} from "react-toastify";
import {useSession} from "../../../hooks/useSession";
import {deleteDependent} from "../../../services/firebase/dependents";
import {updateUser} from "../../../services/firebase/accounts";
import {toList} from "../../../utils/list";

const useDeleteDependent = () => {
    const {user, allUsers} = useSession();
    const [isDeleting, setIsDeleting] = useState(false);

    // Unlink the child from each caretaker, delete the record, then unlink it from the owner.
    // Stops at the first failed write.
    const removeLinksAndRecord = async (dependent) => {
        for (const link of toList(dependent.caretakers)) {
            const caretaker = allUsers[link.id];
            const patch = {
                clients: toList(caretaker.clients).filter((client) => client.id !== dependent.id),
                currentlyInCare: toList(caretaker.currentlyInCare).filter((id) => id !== dependent.id),
            };

            if (!await updateUser(patch, link.id)) {
                return false;
            }
        }

        if (!await deleteDependent(dependent.id)) {
            return false;
        }

        const dependents = toList(allUsers[user.uid].dependents).filter((id) => id !== dependent.id);
        return updateUser({dependents}, user.uid);
    };

    const remove = async (dependent) => {
        setIsDeleting(true);
        const succeeded = await removeLinksAndRecord(dependent);
        setIsDeleting(false);

        if (succeeded) {
            toast.success("Successfully deleted dependent!");
        } else {
            toast.error("Hmm...Something went wrong. Please try again or contact the dev team.");
        }

        return succeeded;
    };

    return {remove, isDeleting};
};

export default useDeleteDependent;

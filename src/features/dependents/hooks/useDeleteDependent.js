import {useState} from "react";
import {toast} from "react-toastify";
import {deleteDependent} from "../../../services/firebase/dependents";

export const useDeleteDependent = () => {
    const [isDeleting, setIsDeleting] = useState(false);

    const remove = async (dependent) => {
        setIsDeleting(true);
        const succeeded = await deleteDependent(dependent);
        setIsDeleting(false);

        if (succeeded) {
            toast.success("Profile deleted");
        } else {
            toast.error("Something went wrong. Please try again.");
        }

        return succeeded;
    };

    return {remove, isDeleting};
};

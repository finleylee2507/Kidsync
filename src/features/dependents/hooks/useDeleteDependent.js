import {useState} from "react";
import {toast} from "react-toastify";
import {deleteDependent} from "../../../services/firebase/dependents";

export const useDeleteDependent = () => {
    const [isDeleting, setIsDeleting] = useState(false);

    const remove = async (dependent) => {
        setIsDeleting(true);
        const succeeded = await deleteDependent(dependent);
        setIsDeleting(false);

        if (!succeeded) {
            toast.error("Something went wrong. Please try again.");
            return false;
        }

        toast.success("Profile deleted");
        return true;
    };

    return {remove, isDeleting};
};

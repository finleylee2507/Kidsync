import {useState} from "react";
import {toast} from "react-toastify";
import {removeAccess, saveAccess} from "../../services/firebase/sharing";
import {toPermissionMap} from "../../helpers/access";

export const useManageAccess = ({dependent, caretakerId, link}) => {
    const [operation, setOperation] = useState(null);
    const childId = dependent.id;

    const run = async (name, write, successMessage) => {
        setOperation(name);
        const succeeded = await write();
        setOperation(null);

        if (!succeeded) {
            toast.error("Something went wrong. Please try again.");
            return false;
        }

        toast.success(successMessage);
        return true;
    };

    const updatePermissions = (sections) => run("update", () => {
        const updatedLink = {...link, permissions: toPermissionMap(sections)};
        return saveAccess({childId, caretakerId, link: updatedLink});
    }, "Access updated");

    const revokeAccess = () => run("terminate", () => removeAccess({childId, caretakerId}), "Access removed");

    return {updatePermissions, revokeAccess, isUpdating: operation === "update", isTerminating: operation === "terminate"};
};

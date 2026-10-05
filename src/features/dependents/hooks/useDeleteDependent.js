import {useRef, useState} from "react";
import {toast} from "react-toastify";
import {deleteDependent} from "../../../services/firebase/dependents";
import {updateUser} from "../../../services/firebase/accounts";
import {useMountedRef} from "../../../hooks/useMountedRef";
import {readStoredList} from "../../../utils/list";

const runWrite = async (write) => {
    try {
        return (await write()) === true;
    } catch {
        return false;
    }
};

const useDeleteDependent = ({user, allUsers, allDependents}) => {
    const [isDeleting, setIsDeleting] = useState(false);
    const pending = useRef(false);
    const mounted = useMountedRef();

    const removeLinksAndRecord = async (id) => {
        const record = allDependents?.[id];
        if (!record) {
            return false;
        }

        // Validate every patch BEFORE any write, including the final owner patch.
        const caretakerPatches = readStoredList(record.caretakers, "caretakers")
            .filter((link) => {
                if (!link || typeof link !== "object" || typeof link.id !== "string") {
                    throw new Error("Invalid caretaker link");
                }

                return Boolean(allUsers?.[link.id]);
            })
            .map((link) => {
                const caretaker = allUsers[link.id];
                return {id: link.id, patch: {
                    clients: readStoredList(caretaker.clients, "clients").filter((client) => client?.id !== id),
                    currentlyInCare: readStoredList(caretaker.currentlyInCare, "currentlyInCare")
                        .filter((childId) => childId !== id),
                }};
            });
        const ownerPatch = {
            dependents: readStoredList(allUsers?.[user.uid]?.dependents, "dependents")
                .filter((childId) => childId !== id),
        };

        // Existing sequential contract: stop on failure; do not claim atomicity.
        for (const caretaker of caretakerPatches) {
            if (!await runWrite(() => updateUser(caretaker.patch, caretaker.id))) {
                return false;
            }
        }
        if (!await runWrite(() => deleteDependent(id))) {
            return false;
        }

        return runWrite(() => updateUser(ownerPatch, user.uid));
    };

    const deleteById = async (id) => {
        if (pending.current) {
            return false;
        }
        pending.current = true;
        setIsDeleting(true);
        let succeeded = false;
        try {
            succeeded = await removeLinksAndRecord(id);
        } catch {
            succeeded = false;
        } finally {
            pending.current = false;
            if (mounted.current) {
                setIsDeleting(false);
            }
        }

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

import {useRef, useState} from "react";
import {toast} from "react-toastify";
import {addNewDependent, getNewDependentKey, updateDependent} from "../../../services/firebase/dependents";
import {uploadFile} from "../../../services/firebase/storage";
import {appendDependentId, buildDependentRecord, DOCUMENT_FIELDS} from "../model/profileForm";
import {useMountedRef} from "../../../hooks/useMountedRef";

const PROFILE_PIC_TYPES = ["image/gif", "image/jpeg", "image/png"];

// Toast text and timing are unchanged from the original create/edit review pages.
const MESSAGES = {
    create: {
        loading: "Creating dependent profile...",
        success: "Successfully created dependent profile! 👌",
        error: "Hmm... Something went wrong. 🤯 Please try again or contact the dev team!",
        autoClose: 2000,
    },
    edit: {
        loading: "Updating dependent profile...",
        success: "Successfully updated dependent profile! 👌",
        error: "Hmm... Something went wrong. 😢 Please try again or contact the dev team!",
        autoClose: 1000,
    },
};

const finishToast = (toastId, render, type, autoClose) => {
    toast.update(toastId, {render, type, isLoading: false, autoClose, closeButton: true, closeOnClick: true});
};

// Owns upload + write for the review step. A ref blocks repeat submits while one is running;
// a failed (false or rejected) write shows an error and leaves the form ready to retry.
export const useDependentSave = ({user, allUsers, dependent = null, onSaved}) => {
    const mounted = useMountedRef();
    const [isSaving, setIsSaving] = useState(false);
    const savingRef = useRef(false);

    // Retries of a new profile reuse one key, so a partial earlier write is overwritten, not orphaned.
    const newIdRef = useRef(null);

    // Successful uploads are reused on retry instead of uploading the same file again.
    const uploadsRef = useRef(new WeakMap());

    // Returns {fileName, fileLink}, or null after showing the original "proceeding" error.
    const uploadOnce = async (file, directory, errorText) => {
        const cached = uploadsRef.current.get(file);

        if (cached) {
            return cached;
        }

        try {
            const [isSuccessful, fileLink] = await uploadFile(file, directory);

            if (isSuccessful) {
                const stored = {fileName: file.name, fileLink};
                uploadsRef.current.set(file, stored);
                return stored;
            }
        } catch {
            // A rejected upload falls back exactly like a failed one.
        }

        toast.error(errorText);
        return null;
    };

    const uploadAll = async (forms) => {
        const uploads = {profilePic: null, documents: {}};
        const profilePic = forms.basic.profilePic;

        if (profilePic && PROFILE_PIC_TYPES.includes(profilePic.type)) {
            uploads.profilePic = await uploadOnce(
                profilePic,
                "dependent-profile-pictures",
                "Error uploading profile picture. Proceeding without failing."
            );
        }

        for (const field of DOCUMENT_FIELDS) {
            if (!mounted.current) {
                break;
            }
            const file = forms.documents[field];

            if (file) {
                uploads.documents[field] = await uploadOnce(
                    file,
                    "dependent-files",
                    `Error uploading ${file.name}. Proceeding without failing.`
                );
            }
        }

        return uploads;
    };

    const writeRecord = async (forms) => {
        const uploads = await uploadAll(forms);
        if (!mounted.current) {
            return false;
        }

        if (dependent) {
            const record = buildDependentRecord({
                forms, id: dependent.id, creatorId: user.uid, uploads, previous: dependent,
            });
            return updateDependent(record, dependent.id);
        }

        if (!newIdRef.current) {
            newIdRef.current = getNewDependentKey();
        }

        const id = newIdRef.current;
        const record = buildDependentRecord({forms, id, creatorId: user.uid, uploads, previous: null});
        const ownerUpdate = {dependents: appendDependentId(allUsers?.[user.uid]?.dependents, id)};

        return addNewDependent(record, ownerUpdate, id, user.uid);
    };

    const save = async (forms) => {
        if (savingRef.current) {
            return;
        }

        savingRef.current = true;
        setIsSaving(true);

        const messages = dependent ? MESSAGES.edit : MESSAGES.create;
        const toastId = toast.loading(messages.loading);
        let isSaved = false;

        try {
            isSaved = await writeRecord(forms);
        } catch {
            isSaved = false;
        }

        if (isSaved) {
            // Stay "saving" while leaving the page so nothing can submit again.
            finishToast(toastId, messages.success, toast.TYPE.SUCCESS, messages.autoClose);
            if (mounted.current) {
                onSaved();
            }
            return;
        }

        finishToast(toastId, messages.error, toast.TYPE.ERROR, messages.autoClose);
        savingRef.current = false;
        if (mounted.current) {
            setIsSaving(false);
        }
    };

    return {save, isSaving};
};

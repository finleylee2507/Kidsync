import {useId, useRef, useState} from "react";
import {toast} from "react-toastify";
import {addNewDependent, getNewDependentKey, updateDependent} from "../../../services/firebase/dependents";
import {uploadFile} from "../../../services/firebase/storage";
import {appendDependentId, buildDependentRecord, DOCUMENTS} from "../model/profileForm";
import {useMountedRef} from "../../../hooks/useMountedRef";
import {finishSavingToast, showSavingToast} from "../../../utils/savingToast";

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

export const useDependentSave = ({user, allUsers, dependent, onSaved}) => {
    const mounted = useMountedRef();
    const [isSaving, setIsSaving] = useState(false);
    const toastId = useId();

    // Kept across retries so a retry doesn't create a second record or re-upload files.
    const newId = useRef(null);
    const uploadedFiles = useRef(new Map());

    const upload = async (file, folder, errorMessage) => {
        if (uploadedFiles.current.has(file)) {
            return uploadedFiles.current.get(file);
        }

        const [uploaded, fileLink] = await uploadFile(file, folder);

        if (!uploaded) {
            toast.error(errorMessage);
            return null;
        }

        const savedFile = {fileName: file.name, fileLink};
        uploadedFiles.current.set(file, savedFile);
        return savedFile;
    };

    const uploadFiles = async (forms) => {
        const uploads = {profilePic: null, documents: {}};
        const picture = forms.basic.profilePic;

        if (picture) {
            uploads.profilePic = await upload(
                picture,
                "dependent-profile-pictures",
                "Couldn't upload the profile picture. Saving without it."
            );
        }

        for (const {field} of DOCUMENTS) {
            const file = forms.documents[field];

            if (file) {
                uploads.documents[field] = await upload(
                    file,
                    "dependent-files",
                    `Couldn't upload ${file.name}. Saving without it.`
                );
            }
        }

        return uploads;
    };

    const writeRecord = (forms, uploads) => {
        if (dependent) {
            const record = buildDependentRecord({
                forms, id: dependent.id, creatorId: user.uid, uploads, previous: dependent,
            });
            return updateDependent(record, dependent.id);
        }

        if (!newId.current) {
            newId.current = getNewDependentKey();
        }

        const id = newId.current;
        const record = buildDependentRecord({forms, id, creatorId: user.uid, uploads, previous: null});
        const ownerUpdate = {dependents: appendDependentId(allUsers[user.uid].dependents, id)};

        return addNewDependent(record, ownerUpdate, id, user.uid);
    };

    const save = async (forms) => {
        const messages = dependent ? MESSAGES.edit : MESSAGES.create;
        setIsSaving(true);
        showSavingToast(toastId, messages.loading);

        const uploads = await uploadFiles(forms);

        // The user left the page while files were uploading, so don't save.
        if (!mounted.current) {
            toast.dismiss(toastId);
            return;
        }

        const saved = await writeRecord(forms, uploads);

        if (!saved) {
            finishSavingToast(toastId, messages.error, toast.TYPE.ERROR, messages.autoClose);
            setIsSaving(false);
            return;
        }

        // isSaving stays true so Submit stays disabled while we leave the page.
        finishSavingToast(toastId, messages.success, toast.TYPE.SUCCESS, messages.autoClose);
        if (mounted.current) {
            onSaved();
        }
    };

    return {save, isSaving};
};

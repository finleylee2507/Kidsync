import {useEffect, useRef} from "react";
import {useForm} from "@mantine/form";
import {splitDisplayName} from "../model/profileName";

const PHONE_PATTERN = /^\+1 \(\d{3}\) \d{3}-\d{4}$/;

// The editable fields that come from the saved users record.
const toDraft = (record) => {
    const {firstName, lastName} = splitDisplayName(record.displayName);

    return {
        firstName,
        lastName,
        email: record.email ?? "",
        phoneNumber: record.displayedPhoneNumber ?? "",
    };
};

const hasUnsavedEdits = (values, savedDraft) => {
    if (values.profilePic) {
        return true;
    }

    return Object.keys(savedDraft).some((field) => values[field] !== savedDraft[field]);
};

// Form state for the profile editor.
// The page supplies a ready profile and remounts the form for a different account.
// Background updates may refresh clean fields, but must not overwrite unsaved edits.
const useProfileDraft = (profile) => {
    const savedDraft = toDraft(profile);
    const savedKey = JSON.stringify(savedDraft);
    const lastSyncedDraft = useRef(savedDraft);
    const form = useForm({
        initialValues: {...savedDraft, profilePic: null},
        validate: {
            phoneNumber: (value) => {
                if (value && !PHONE_PATTERN.test(value)) {
                    return "Invalid phone number";
                }

                return null;
            },
        },
    });

    useEffect(() => {
        if (hasUnsavedEdits(form.values, lastSyncedDraft.current)) {
            return;
        }

        form.setValues(savedDraft);
        lastSyncedDraft.current = savedDraft;
    }, [savedKey]);

    return form;
};

export default useProfileDraft;

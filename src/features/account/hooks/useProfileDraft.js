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

const hasUnsavedEdits = (values, hydrated) => {
    if (values.profilePic) {
        return true;
    }

    return Object.keys(hydrated.draft).some((field) => values[field] !== hydrated.draft[field]);
};

// Form state for the profile editor.
// The form is filled from the saved record when it first arrives, and again
// only when this user's saved values really change and there are no unsaved
// edits. A live users-table update for someone else never resets the draft.
const useProfileDraft = ({user, allUsers}) => {
    const form = useForm({
        initialValues: {
            firstName: "",
            lastName: "",
            email: "",
            phoneNumber: "",
            profilePic: null,
        },
        validate: {
            phoneNumber: (value) => {
                if (value && !PHONE_PATTERN.test(value)) {
                    return "Invalid phone number";
                }

                return null;
            },
        },
    });

    const uid = user ? user.uid : null;
    const savedRecord = uid && allUsers ? allUsers[uid] : undefined;
    const savedDraft = savedRecord ? toDraft(savedRecord) : null;
    const savedKey = savedDraft ? JSON.stringify([uid, savedDraft]) : null;

    // {uid, draft} last copied into the form.
    const hydratedRef = useRef(null);

    useEffect(() => {
        if (!savedDraft) {
            return;
        }

        const hydrated = hydratedRef.current;
        const isSameUser = hydrated !== null && hydrated.uid === uid;

        if (isSameUser && hasUnsavedEdits(form.values, hydrated)) {
            return;
        }

        form.setValues(savedDraft);
        hydratedRef.current = {uid, draft: savedDraft};
    }, [savedKey]);

    return {form, savedRecord};
};

export default useProfileDraft;

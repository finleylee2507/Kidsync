import {useEffect, useRef} from "react";
import {useForm} from "@mantine/form";
import {splitDisplayName} from "../model/profileName";

const useAccountSetupDraft = ({user, allUsers}) => {
    const hydratedUid = useRef(null);
    const form = useForm({
        initialValues: {firstName: "", lastName: "", email: "", phoneNumber: "", profilePic: null},
        validate: {
            email: (value) => /^\S+@\S+$/.test(value) ? null : "Invalid email",
            phoneNumber: (value) => {
                if (!value) {
                    return "Please enter a phone number";
                }

                return /^\+1 \(\d{3}\) \d{3}-\d{4}$/.test(value) ? null : "Invalid phone number";
            },
        },
    });
    const record = allUsers?.[user?.uid];

    useEffect(() => {
        if (!user || !record || hydratedUid.current === user.uid) {
            return;
        }
        hydratedUid.current = user.uid;
        const values = {email: user.email};
        if (record.isThirdParty) {
            Object.assign(values, splitDisplayName(user.displayName));
        }
        form.setValues(values);
    }, [user, record]);

    return form;
};

export default useAccountSetupDraft;

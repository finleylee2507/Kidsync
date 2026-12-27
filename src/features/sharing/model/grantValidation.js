import {toEmailKey} from "../../account/model/emailLookup";
import {findUserId} from "../../../services/firebase/accounts";
import {isEmail} from "../../../utils/validation";

export const validateGrant = async ({values, user, dependent}) => {
    const errors = {};
    if (!values.relationship) {
        errors.relationship = "This field is required";
    }
    if (values.relationship === "other" && !values.otherRelationship) {
        errors.otherRelationship = "This field is required";
    }
    if (!values.email) {
        errors.email = "Please enter an email";
        return {errors, clientId: null};
    }
    if (!isEmail(values.email)) {
        errors.email = "Please enter a valid email";
        return {errors, clientId: null};
    }

    const [succeeded, clientId] = await findUserId(toEmailKey(values.email));
    if (!succeeded) {
        errors.email = "We couldn't look up this email. Please try again.";
    } else if (!clientId) {
        errors.email = "There's no user registered under this email address";
    } else if (clientId === user.uid) {
        errors.email = "You can't grant access to yourself.";
    } else if (dependent.caretakers?.[clientId]) {
        errors.email = "You've already shared this profile with them.";
    }

    return {errors, clientId};
};

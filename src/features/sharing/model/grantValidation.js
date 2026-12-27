import {toEmailKey} from "../../account/model/emailLookup";
import {findUserId} from "../../../services/firebase/accounts";
import {isEmail} from "../../../utils/validation";

const getRelationshipErrors = ({relationship, otherRelationship}) => {
    if (!relationship) {
        return {relationship: "This field is required"};
    }

    const isOtherLeftBlank = relationship === "other" && !otherRelationship;

    return isOtherLeftBlank ? {otherRelationship: "This field is required"} : {};
};

// Returns {clientId} or {error}.
const findRecipient = async ({email, user, dependent}) => {
    if (!email) {
        return {error: "Please enter an email"};
    }

    if (!isEmail(email)) {
        return {error: "Please enter a valid email"};
    }

    const [succeeded, clientId] = await findUserId(toEmailKey(email));

    if (!succeeded) {
        return {error: "We couldn't look up this email. Please try again."};
    }

    if (!clientId) {
        return {error: "There's no user registered under this email address"};
    }

    if (clientId === user.uid) {
        return {error: "You can't grant access to yourself."};
    }

    const isAlreadyShared = Boolean(dependent.caretakers?.[clientId]);

    return isAlreadyShared ? {error: "You've already shared this profile with them."} : {clientId};
};

export const validateGrant = async ({values, user, dependent}) => {
    const errors = getRelationshipErrors(values);
    const {error, clientId} = await findRecipient({email: values.email, user, dependent});

    if (error) {
        errors.email = error;
    }

    return {errors, clientId};
};

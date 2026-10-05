import {fromEmailToDbString} from "../../account/model/emailLookup";
import {toList} from "../../../utils/list";

export const validateGrant = async ({values, user, allUsers, dependent, mapping}) => {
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
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
        errors.email = "Please enter a valid email";
        return {errors, clientId: null};
    }

    const clientId = mapping?.[await fromEmailToDbString(values.email)];
    if (toList(dependent?.caretakers).filter(Boolean).some((link) => link.id === clientId)) {
        errors.email = "This person has already been granted access to the dependent.";
    }
    if (user.uid === clientId) {
        errors.email = "You can't grant access to yourself.";
    }
    if (!allUsers?.[clientId]) {
        errors.email = "There's no user registered under this email address";
    }

    return {errors, clientId};
};

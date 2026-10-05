// Caretaker permission rules for the detail view. This is UI hiding only;
// it is not server authorization.

import {toList} from "../../../utils/list";

const PROFILE_SECTIONS = ["basic", "education", "generalCare", "documents", "reminders"];
const PERMISSION_SECTIONS = [...PROFILE_SECTIONS, "emergency"];

// Missing or malformed permissions mean no access.
export const normalizePermissions = (permissions) => {
    return toList(permissions).filter((permission) => PERMISSION_SECTIONS.includes(permission));
};

// Emergency counts only when the caretaker arrived through the emergency action.
export const hasVisibleInformation = (permissions, showEmergency) => {
    return permissions.some((permission) => {
        if (permission === "emergency") {
            return Boolean(showEmergency);
        }

        return PROFILE_SECTIONS.includes(permission);
    });
};

export const canShowEmergency = (permissions, showEmergency) => {
    return permissions.includes("emergency") && Boolean(showEmergency);
};

export const emptyAccessMessage = (permissions, showEmergency) => {
    if (permissions.includes("emergency") && !showEmergency) {
        return "Only emergency information is shared with you. Return to My Clients and choose Emergency info.";
    }

    return "No profile information is shared with you. Ask the owner to review your access.";
};

import {saveTogether} from "./writes";

// The rules trust the child's `caretakers`. The caretaker's `clients` only tells their app what to load.
export const saveAccess = ({childId, caretakerId, link}) => saveTogether({
    [`dependents/${childId}/caretakers/${caretakerId}`]: link,
    [`users/${caretakerId}/clients/${childId}`]: link,
});

export const removeAccess = ({childId, caretakerId}) => saveTogether({
    [`dependents/${childId}/caretakers/${caretakerId}`]: null,
    [`users/${caretakerId}/clients/${childId}`]: null,
    [`users/${caretakerId}/currentlyInCare/${childId}`]: null,
});

import {toList} from "../../../utils/list";

export const RELATIONSHIPS = [
    {value: "coparent", label: "Co-Parent"},
    {value: "doctor", label: "Doctor"},
    {value: "babysitter", label: "Babysitter"},
    {value: "schoolstaff", label: "School Staff"},
];

// "Other" relationships are saved as typed.
export const formatRelationship = (relationship) =>
    RELATIONSHIPS.find(({value}) => value === relationship)?.label ?? relationship;

// null if access was revoked or the child no longer exists.
export const resolveClientAccess = ({id, profile, records}) => {
    const link = toList(profile.clients).find((item) => item.id === id);
    const client = records?.[id];

    if (!link || !client) {
        return null;
    }

    return {client, permissions: link.permissions};
};

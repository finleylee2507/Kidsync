export const RELATIONSHIPS = [
    {value: "coparent", label: "Co-Parent"},
    {value: "doctor", label: "Doctor"},
    {value: "babysitter", label: "Babysitter"},
    {value: "schoolstaff", label: "School Staff"},
];

// "Other" relationships are saved as typed.
export const formatRelationship = (relationship) =>
    RELATIONSHIPS.find(({value}) => value === relationship)?.label ?? relationship;

// The checkboxes use a list. The database uses {emergency: true} because its rules can't search a list.
export const toPermissionMap = (sections) => Object.fromEntries(sections.map((section) => [section, true]));
export const toPermissionList = (permissions) => Object.keys(permissions ?? {});

// null if access was revoked or the child no longer exists.
export const resolveClientAccess = ({id, profile, records}) => {
    const client = records[id];

    if (!profile.clients?.[id] || !client) {
        return null;
    }

    return {client, permissions: client.visibleSections};
};

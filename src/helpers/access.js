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

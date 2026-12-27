import {toPermissionList} from "../../sharing/model/access";

// Every caretaker may see these, whichever sections are shared.
const ALWAYS_SHARED = ["creator", "basic/firstName", "basic/lastName", "basic/profilePic"];

const sectionPath = (id, section) => `/dependents/${id}/${section}`;

export const sharedPaths = (id, link) =>
    [...ALWAYS_SHARED, ...toPermissionList(link.permissions)].map((part) => sectionPath(id, part));

// Same shape as the full record, without the sections that aren't shared.
// null while the child is loading, or if it no longer exists.
export const buildSharedRecord = (id, link, values) => {
    const creator = values[sectionPath(id, "creator")];
    const firstName = values[sectionPath(id, "basic/firstName")];

    if (!creator || !firstName) {
        return null;
    }

    // A section can be on in the link but not loaded yet, or already turned off by the parent.
    const visibleSections = toPermissionList(link.permissions)
        .filter((section) => Boolean(values[sectionPath(id, section)]));
    const sections = Object.fromEntries(
        visibleSections.map((section) => [section, values[sectionPath(id, section)]])
    );

    return {
        ...sections,
        id,
        creator,
        visibleSections,
        basic: {
            ...sections.basic,
            firstName,
            lastName: values[sectionPath(id, "basic/lastName")] ?? "",
            profilePic: values[sectionPath(id, "basic/profilePic")],
        },
    };
};

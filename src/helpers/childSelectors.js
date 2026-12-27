// Skip ids whose record is gone (briefly happens while a child is being deleted).
export const selectMyChildIDs = (profile, records) =>
    Object.keys(profile.dependents ?? {}).filter((id) => Boolean(records[id]));

// The id comes from the URL, so make sure it's one of the owner's children.
export const resolveMyChild = ({id, profile, records}) => {
    const isOwned = Boolean(profile.dependents?.[id]);

    return isOwned ? records[id] ?? null : null;
};

// Shared children whose record still exists.
export const selectSharedChildIDs = (profile, records) =>
    Object.keys(profile.clients ?? {}).filter((id) => Boolean(records[id]));

export const selectInCareIDs = (profile, records) =>
    selectSharedChildIDs(profile, records).filter((id) => Boolean(profile.currentlyInCare?.[id]));

// null if access was revoked or the child no longer exists.
export const resolveSharedChild = ({id, profile, records}) => {
    const client = records[id];

    if (!profile.clients?.[id] || !client) {
        return null;
    }

    return {client, permissions: client.visibleSections};
};

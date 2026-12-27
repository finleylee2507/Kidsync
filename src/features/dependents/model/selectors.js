// Skip ids whose record is gone (briefly happens while a child is being deleted).
export const selectOwnedDependentIDs = (profile, records) =>
    Object.keys(profile.dependents ?? {}).filter((id) => Boolean(records[id]));

// The id comes from the URL, so make sure it's one of the owner's children.
export const resolveOwnedDependent = ({id, profile, records}) => {
    const isOwned = Boolean(profile.dependents?.[id]);

    return isOwned ? records[id] ?? null : null;
};

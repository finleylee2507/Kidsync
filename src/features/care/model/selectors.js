// Shared children whose record still exists.
export const selectVisibleClientIDs = (profile, records) =>
    Object.keys(profile.clients ?? {}).filter((id) => Boolean(records[id]));

export const selectInCareIDs = (profile, records) =>
    selectVisibleClientIDs(profile, records).filter((id) => Boolean(profile.currentlyInCare?.[id]));

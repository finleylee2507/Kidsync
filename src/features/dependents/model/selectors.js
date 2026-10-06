import {toList} from "../../../utils/list";

// The owner's child IDs that still have a record.
// While a child is being deleted, its ID can stay in the owner's list for a moment after the record is gone.
export const selectOwnedDependentIDs = (profile, records) =>
    toList(profile?.dependents).filter((id) => Boolean(records?.[id]));

// The owner's own child record, or null when it is not theirs or no longer exists.
export const resolveOwnedDependent = ({id, user, profile, records}) => {
    const record = records?.[id];
    const linked = toList(profile?.dependents).includes(id);

    if (!user || !linked || !record || record.creator !== user.uid) {
        return null;
    }

    return record;
};

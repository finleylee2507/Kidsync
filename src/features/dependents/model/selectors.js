import {toList} from "../../../utils/list";

// Skip ids whose record is gone (briefly happens while a child is being deleted).
export const selectOwnedDependentIDs = (profile, records) =>
    toList(profile.dependents).filter((id) => Boolean(records?.[id]));

// The id comes from the URL, so make sure it's one of the owner's children.
export const resolveOwnedDependent = ({id, profile, records}) => {
    const record = records?.[id];
    const isOwned = toList(profile.dependents).includes(id);

    return isOwned && record ? record : null;
};

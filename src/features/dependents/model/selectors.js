import {toList} from "../../../utils/list";
import {isRecognizableDependent, normalizeDependentRecord} from "./record";

export const selectOwnedDependentIDs = (profile, records) =>
    toList(profile?.dependents).filter((id) => isRecognizableDependent(records?.[id], id));

export const resolveOwnedDependent = ({id, user, profile, records}) => {
    const record = records?.[id];
    const linked = toList(profile?.dependents).includes(id);
    if (!user || !linked || !isRecognizableDependent(record, id) || record.creator !== user.uid) {
        return null;
    }

    return normalizeDependentRecord(record);
};

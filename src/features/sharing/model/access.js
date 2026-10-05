import {toList} from "../../../utils/list";
import {isRecognizableDependent, normalizeDependentRecord} from "../../dependents/model/record";
import {normalizePermissions} from "./permissions";

// Current account grants only. Navigation snapshots never supply access rights.
export const resolveClientAccess = ({id, profile, records}) => {
    const link = toList(profile?.clients).filter(Boolean).find((item) => item.id === id);
    const record = records?.[id];
    if (!link || !isRecognizableDependent(record, id)) {
        return null;
    }

    const client = normalizeDependentRecord(record);
    if (!client) {
        return null;
    }

    return {client, permissions: normalizePermissions(link.permissions)};
};

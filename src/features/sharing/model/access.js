import {toList} from "../../../utils/list";
import {normalizePermissions} from "./permissions";

// The child and the access rights the caretaker currently has, or null when the
// access was revoked or the child no longer exists.
export const resolveClientAccess = ({id, profile, records}) => {
    const link = toList(profile?.clients).find((item) => item.id === id);
    const client = records?.[id];

    if (!link || !client) {
        return null;
    }

    return {client, permissions: normalizePermissions(link.permissions)};
};

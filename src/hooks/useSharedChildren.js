import {useDbPaths} from "./useDbData";
import {buildSharedChild, sharedPaths} from "../helpers/sharedChild";

// Children shared with this caretaker, by id. Each holds only the sections they may see.
export const useSharedChildren = (profile) => {
    const clients = Object.entries(profile.clients ?? {});
    const {values, loading} = useDbPaths(clients.flatMap(([id, link]) => sharedPaths(id, link)));
    const records = Object.fromEntries(clients.map(([id, link]) => [id, buildSharedChild(id, link, values)]));

    return {records, loading};
};

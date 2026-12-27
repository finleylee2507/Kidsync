import {useDbPaths} from "../../../hooks/useDbData";
import {buildSharedRecord, sharedPaths} from "../model/sharedRecord";

// Children shared with this caretaker, by id. Each holds only the sections they may see.
export const useSharedRecords = (profile) => {
    const clients = Object.entries(profile.clients ?? {});
    const {values, loading} = useDbPaths(clients.flatMap(([id, link]) => sharedPaths(id, link)));
    const records = Object.fromEntries(clients.map(([id, link]) => [id, buildSharedRecord(id, link, values)]));

    return {records, loading};
};

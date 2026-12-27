import {useDbPaths} from "./useDbData";

// The parent's own children, by id.
export const useMyChildren = (profile) => {
    const ids = Object.keys(profile.dependents ?? {});
    const {values, loading} = useDbPaths(ids.map((id) => `/dependents/${id}`));
    const records = Object.fromEntries(ids.map((id) => [id, values[`/dependents/${id}`]]));

    return {records, loading};
};

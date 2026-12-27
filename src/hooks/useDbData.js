import {useEffect, useState} from "react";
import {subscribeToData} from "../services/firebase/subscriptions";

export const useDbData = (path) => {
    const [state, setState] = useState({path, data: undefined, error: null});

    useEffect(() => {
        setState({path, data: undefined, error: null});

        if (!path) {
            return;
        }

        return subscribeToData(
            path,
            (data) => setState({path, data, error: null}),
            (error) => setState({path, data: undefined, error})
        );
    }, [path]);

    // Right after the path changes, don't return data from the old path.
    return state.path === path ? [state.data, state.error] : [undefined, null];
};

// Listens to several paths at once. A path the rules refuse reads as null, like missing data.
export const useDbPaths = (paths) => {
    const [values, setValues] = useState({});
    const [hasLoaded, setHasLoaded] = useState(false);
    const isWaiting = paths.some((path) => values[path] === undefined);
    const key = JSON.stringify(paths);

    useEffect(() => {
        const current = JSON.parse(key);
        const save = (path, value) => setValues((latest) => ({...latest, [path]: value}));

        // Forget paths we stopped listening to, so old data can't come back.
        setValues((latest) => Object.fromEntries(
            Object.entries(latest).filter(([path]) => current.includes(path))
        ));

        const unsubscribes = current.map((path) =>
            subscribeToData(path, (data) => save(path, data), () => save(path, null)));

        return () => unsubscribes.forEach((unsubscribe) => unsubscribe());
    }, [key]);

    useEffect(() => {
        if (!isWaiting) {
            setHasLoaded(true);
        }
    }, [isWaiting]);

    // Only the first load counts, so the page stays open when one more path is added.
    return {values, loading: isWaiting && !hasLoaded};
};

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

import {useEffect, useState} from "react";
import {subscribeToData} from "../services/firebase/subscriptions";

export const useDbData = (path) => {
    const [state, setState] = useState({path, data: undefined, error: null});

    useEffect(() => {
        setState({path, data: undefined, error: null});
        if (!path) {
            return;
        }

        let active = true;
        const unsubscribe = subscribeToData(path, (data) => {
            if (active) {
                setState({path, data, error: null});
            }
        }, (error) => {
            if (active) {
                setState({path, data: undefined, error});
            }
        });
        return () => {
            active = false;
            unsubscribe();
        };
    }, [path]);

    // Do not show the previous user's record in the render before effects run.
    return state.path === path ? [state.data, state.error] : [undefined, null];
};

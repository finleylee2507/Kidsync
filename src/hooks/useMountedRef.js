import {useEffect, useRef} from "react";

// For async handlers that shouldn't navigate or toast after the user has left the page.
export const useMountedRef = () => {
    const mounted = useRef(false);

    useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
        };
    }, []);

    return mounted;
};

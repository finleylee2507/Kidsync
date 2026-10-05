import {useEffect, useRef} from "react";

// Async form results may finish after navigation. Do not move an inactive screen.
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

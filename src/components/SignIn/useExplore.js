import {useState} from "react";
import {useNavigate} from "react-router-dom";
import {startDemo} from "../../helpers/demo";
import {DEMO_PAGES} from "../../helpers/demoFamily";

export const useExplore = () => {
    const navigate = useNavigate();
    const [startingRole, setStartingRole] = useState(null);
    const [hasFailed, setHasFailed] = useState(false);

    const explore = async (role) => {
        setHasFailed(false);
        setStartingRole(role);
        const hasStarted = await startDemo(role);

        if (hasStarted) {
            navigate(DEMO_PAGES[role]);
            return;
        }

        setStartingRole(null);
        setHasFailed(true);
    };

    return {explore, startingRole, hasFailed};
};

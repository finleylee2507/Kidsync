import React from "react";
import {useDbData} from "../hooks/useDbData";
import {SessionFixture} from "./SessionFixture";

// Route tests supply ready session data and controlled subscription snapshots.
export const PageFixture = ({Page, user, allUsers, allDependents, emailToIDMapping = {}}) => {
    useDbData.mockImplementation((path) => [path === "/dependents" ? allDependents
        : path === "/emailToID" ? emailToIDMapping : allUsers, null]);

    return (
        <SessionFixture user={user} allUsers={allUsers}>
            <Page/>
        </SessionFixture>
    );
};

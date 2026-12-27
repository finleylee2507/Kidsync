import React from "react";
import {serveTables} from "./firebaseMock";
import {SessionFixture} from "./SessionFixture";

// Route tests supply ready session data and controlled subscription snapshots.
export const PageFixture = ({Page, user, allUsers, allDependents}) => {
    serveTables({users: allUsers, dependents: allDependents});

    return (
        <SessionFixture user={user} allUsers={allUsers}>
            <Page/>
        </SessionFixture>
    );
};

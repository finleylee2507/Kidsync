import React from "react";
import {SessionContext} from "../context/SessionProvider";
import {useDbData} from "../hooks/useDbData";
import {firebaseMock} from "./firebaseMock";

// Route tests supply ready session data and controlled subscription snapshots.
export const PageFixture = ({Page, user, allUsers, allDependents, emailToIDMapping = {}}) => {
    useDbData.mockImplementation((path) => [path === "/dependents" ? allDependents
        : path === "/emailToID" ? emailToIDMapping : allUsers, null]);

    return (
        <SessionContext.Provider value={{user, allUsers, profile: allUsers?.[user?.uid],
            usersError: null, signOut: firebaseMock.signOut}}>
            <Page/>
        </SessionContext.Provider>
    );
};

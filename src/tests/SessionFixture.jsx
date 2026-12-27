import React from "react";
import {SessionContext} from "../context/SessionProvider";

// Supplies a session to components that read useSession(). `allUsers` is the fake users table;
// undefined means it is still loading.
export const SessionFixture = ({user, allUsers, profileError = null, children}) => {
    const profile = allUsers === undefined ? undefined : allUsers?.[user?.uid] ?? null;

    return (
        <SessionContext.Provider value={{user, profile, profileError}}>
            {children}
        </SessionContext.Provider>
    );
};

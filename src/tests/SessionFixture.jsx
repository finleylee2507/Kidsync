import React from "react";
import {SessionContext} from "../context/SessionProvider";

// Supplies a ready session to components that read useSession().
export const SessionFixture = ({user, allUsers, children}) => (
    <SessionContext.Provider value={{user, allUsers, profile: allUsers?.[user?.uid], usersError: null}}>
        {children}
    </SessionContext.Provider>
);

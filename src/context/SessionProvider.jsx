import React, {createContext} from "react";
import {useAuthState} from "../hooks/useAuthState";
import {useDbData} from "../hooks/useDbData";
import {signOut} from "../services/firebase/auth";

export const SessionContext = createContext(null);

// Owns auth/account readiness. Care data belongs to the route that needs it.
export const SessionProvider = ({children}) => {
    const user = useAuthState();
    const [allUsers, usersError] = useDbData(user ? "/users" : null);
    const profile = allUsers?.[user?.uid];

    return (
        <SessionContext.Provider value={{user, allUsers, profile, usersError, signOut}}>
            {children}
        </SessionContext.Provider>
    );
};

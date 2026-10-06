import React, {createContext, useEffect, useState} from "react";
import {useDbData} from "../hooks/useDbData";
import {signOut, subscribeToAuth} from "../services/firebase/auth";

export const SessionContext = createContext(null);

// Owns auth/account readiness. Care data belongs to the route that needs it.
export const SessionProvider = ({children}) => {
    // undefined = still checking, null = signed out.
    const [user, setUser] = useState();
    useEffect(() => subscribeToAuth(setUser), []);

    const [allUsers, usersError] = useDbData(user ? "/users" : null);
    const profile = allUsers?.[user?.uid];

    return (
        <SessionContext.Provider value={{user, allUsers, profile, usersError, signOut}}>
            {children}
        </SessionContext.Provider>
    );
};

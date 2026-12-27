import React, {createContext, useEffect, useState} from "react";
import {useDbData} from "../hooks/useDbData";
import {subscribeToAuth} from "../services/firebase/auth";

export const SessionContext = createContext(null);

export const SessionProvider = ({children}) => {
    // undefined = still checking, null = signed out.
    const [user, setUser] = useState();
    useEffect(() => subscribeToAuth(setUser), []);

    // undefined = still loading, null = no profile saved yet.
    const [profile, profileError] = useDbData(user ? `/users/${user.uid}` : null);

    return (
        <SessionContext.Provider value={{user, profile, profileError}}>
            {children}
        </SessionContext.Provider>
    );
};

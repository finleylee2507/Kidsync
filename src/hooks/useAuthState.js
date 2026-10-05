import {useEffect, useState} from "react";
import {subscribeToAuth} from "../services/firebase/auth";

export const useAuthState = () => {
    const [user, setUser] = useState();
    useEffect(() => subscribeToAuth(setUser), []);
    return user;
};

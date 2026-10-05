import React from "react";
import {Outlet} from "react-router-dom";
import {Navbar} from "./Navbar";
import {useSession} from "../../hooks/useSession";

const AppLayout = () => {
    const {profile, signOut} = useSession();

    return (
        <>
            <Navbar profile={profile} onSignOut={signOut}/>
            <Outlet/>
        </>
    );
};

export default AppLayout;

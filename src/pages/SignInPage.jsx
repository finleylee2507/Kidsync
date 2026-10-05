import React, {useState} from "react";
import {Navigate} from "react-router-dom";
import SignInPanel from "../features/auth/components/SignInPanel";
import {useSession} from "../hooks/useSession";
import {paths} from "../routes/paths";

const SignInPage = () => {
    const {user, allUsers, usersError} = useSession();
    const [destination, setDestination] = useState(null);
    if (destination && user && !usersError) {
        return <Navigate to={destination === "setup" ? paths.accountSetup : paths.home}/>;
    }

    return <SignInPanel sessionUser={user} allUsers={allUsers} dataError={usersError} onNavigate={setDestination}
        signUpHref={paths.signUp} resetHref={paths.resetPassword}/>;
};

export default SignInPage;

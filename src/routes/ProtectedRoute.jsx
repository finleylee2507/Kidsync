import React from "react";
import {Navigate, Outlet} from "react-router-dom";
import {useSession} from "../hooks/useSession";
import LoadingState from "../components/LoadingState";
import ErrorState from "../components/ErrorState";
import {paths} from "./paths";

// UI readiness only; Firebase rules remain responsible for server authorization.
const ProtectedRoute = ({allowIncompleteProfile = false, children}) => {
    const {user, profile, allUsers, usersError} = useSession();

    if (user === undefined) {
        return <LoadingState message="Checking sign-in..."/>;
    }
    if (!user) {
        return <Navigate to={paths.signIn} replace/>;
    }
    if (usersError) {
        return <ErrorState/>;
    }
    if (allUsers === undefined) {
        return <LoadingState message="Loading your account..."/>;
    }
    if (!profile) {
        return <Navigate to={paths.signIn} replace/>;
    }
    if (!allowIncompleteProfile && !profile.isProfileCompleted) {
        return <Navigate to={paths.accountSetup} replace/>;
    }

    return children || <Outlet/>;
};

export default ProtectedRoute;

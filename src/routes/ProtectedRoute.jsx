import React from "react";
import {Navigate, Outlet} from "react-router-dom";
import {useSession} from "../hooks/useSession";
import {ErrorState, LoadingState} from "../components/common";
import {paths} from "./paths";

const ProtectedRoute = ({allowIncompleteProfile = false, children}) => {
    const {user, profile, profileError} = useSession();

    if (user === undefined) {
        return <LoadingState message="Checking sign-in..."/>;
    }

    if (!user) {
        return <Navigate to={paths.signIn} replace/>;
    }

    if (profileError) {
        return <ErrorState/>;
    }

    if (profile === undefined) {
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

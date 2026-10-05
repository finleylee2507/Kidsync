import React from "react";
import {useNavigate} from "react-router-dom";
import ProfileSettings from "../features/account/components/ProfileSettings";
import {useSession} from "../hooks/useSession";
import {paths} from "../routes/paths";

const ProfileSettingsPage = () => {
    const {user, allUsers} = useSession();
    const navigate = useNavigate();

    return <ProfileSettings key={user.uid} user={user} allUsers={allUsers}
        onSaved={() => navigate(paths.home)}/>;
};

export default ProfileSettingsPage;

import React from "react";
import {useNavigate} from "react-router-dom";
import AccountSetupForm from "../features/account/components/AccountSetupForm";
import {useSession} from "../hooks/useSession";
import {paths} from "../routes/paths";

const AccountSetupPage = () => {
    const {user, allUsers} = useSession();
    const navigate = useNavigate();

    return <AccountSetupForm key={user.uid} user={user} allUsers={allUsers}
        onSaved={() => navigate(paths.home)}/>;
};

export default AccountSetupPage;

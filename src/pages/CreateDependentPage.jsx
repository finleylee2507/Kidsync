import React from "react";
import {useNavigate} from "react-router-dom";
import DependentProfileEditor from "../features/dependents/components/editor/DependentProfileEditor";
import {useSession} from "../hooks/useSession";
import {paths} from "../routes/paths";

const CreateDependentPage = () => {
    const {user, allUsers} = useSession();
    const navigate = useNavigate();

    return <DependentProfileEditor key={user.uid} user={user} allUsers={allUsers}
        onSaved={() => navigate(paths.dependents)} onReturn={() => navigate(paths.dependents)}/>;
};

export default CreateDependentPage;

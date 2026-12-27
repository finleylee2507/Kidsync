import React from "react";
import {useNavigate} from "react-router-dom";
import ChildForm from "../components/ChildForm";
import {useSession} from "../hooks/useSession";
import {paths} from "../routes/paths";

const AddChildPage = () => {
    const {user} = useSession();
    const navigate = useNavigate();

    return <ChildForm user={user}
        onSaved={() => navigate(paths.dependents)} onReturn={() => navigate(paths.dependents)}/>;
};

export default AddChildPage;

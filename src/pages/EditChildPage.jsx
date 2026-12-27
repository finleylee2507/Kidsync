import React from "react";
import {Navigate, useNavigate, useParams} from "react-router-dom";
import AsyncContent from "../components/AsyncContent";
import ChildForm from "../components/ChildForm";
import {useMyChildren} from "../hooks/useMyChildren";
import {resolveMyChild} from "../helpers/childSelectors";
import {useSession} from "../hooks/useSession";
import {paths, profileUnavailableState} from "../routes/paths";

const EditChildPage = () => {
    const {dependentId} = useParams();
    const navigate = useNavigate();
    const {user, profile} = useSession();
    const {records, loading} = useMyChildren(profile);
    const dependent = resolveMyChild({id: dependentId, profile, records});
    const returnToList = () => navigate(paths.dependents);

    return (
        <AsyncContent loading={loading}>
            {dependent ? <ChildForm key={dependentId} dependent={dependent}
                user={user} onSaved={returnToList} onReturn={returnToList}/>
                : <Navigate to={paths.dependents} replace state={profileUnavailableState}/>}
        </AsyncContent>
    );
};

export default EditChildPage;

import React from "react";
import {Navigate, useNavigate, useParams} from "react-router-dom";
import AsyncContent from "../components/AsyncContent";
import DependentProfileEditor from "../features/dependents/components/editor/DependentProfileEditor";
import {useOwnedRecords} from "../features/dependents/hooks/useOwnedRecords";
import {resolveOwnedDependent} from "../features/dependents/model/selectors";
import {useSession} from "../hooks/useSession";
import {paths, profileUnavailableState} from "../routes/paths";

const EditDependentPage = () => {
    const {dependentId} = useParams();
    const navigate = useNavigate();
    const {user, profile} = useSession();
    const {records, loading} = useOwnedRecords(profile);
    const dependent = resolveOwnedDependent({id: dependentId, profile, records});
    const returnToList = () => navigate(paths.dependents);

    return (
        <AsyncContent loading={loading}>
            {dependent ? <DependentProfileEditor key={dependentId} dependent={dependent}
                user={user} onSaved={returnToList} onReturn={returnToList}/>
                : <Navigate to={paths.dependents} replace state={profileUnavailableState}/>}
        </AsyncContent>
    );
};

export default EditDependentPage;

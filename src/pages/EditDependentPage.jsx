import React from "react";
import {Navigate, useNavigate, useParams} from "react-router-dom";
import AsyncContent from "../components/AsyncContent";
import DependentProfileEditor from "../features/dependents/components/editor/DependentProfileEditor";
import {useDependentRecords} from "../features/dependents/hooks/useDependentRecords";
import {resolveOwnedDependent} from "../features/dependents/model/selectors";
import {useSession} from "../hooks/useSession";
import {paths, profileUnavailableState} from "../routes/paths";

const EditDependentPage = () => {
    const {dependentId} = useParams();
    const navigate = useNavigate();
    const {user, profile, allUsers} = useSession();
    const {records, loading, error} = useDependentRecords();
    const dependent = resolveOwnedDependent({id: dependentId, user, profile, records});
    const returnToList = () => navigate(paths.dependents);

    return (
        <AsyncContent loading={loading} error={error}>
            {dependent ? <DependentProfileEditor key={`${user.uid}:${dependentId}`} dependent={dependent}
                user={user} allUsers={allUsers} onSaved={returnToList} onReturn={returnToList}/>
                : <Navigate to={paths.dependents} replace state={profileUnavailableState}/>}
        </AsyncContent>
    );
};

export default EditDependentPage;

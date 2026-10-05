import React from "react";
import {Navigate, useNavigate, useParams} from "react-router-dom";
import AsyncContent from "../components/AsyncContent";
import OwnerDependentDetails from "../features/dependents/components/details/OwnerDependentDetails";
import {useDependentRecords} from "../features/dependents/hooks/useDependentRecords";
import {resolveOwnedDependent} from "../features/dependents/model/selectors";
import {useSession} from "../hooks/useSession";
import {paths, profileUnavailableState} from "../routes/paths";

const DependentDetailsPage = () => {
    const {dependentId} = useParams();
    const navigate = useNavigate();
    const {user, profile} = useSession();
    const {records, loading, error} = useDependentRecords();
    const dependent = resolveOwnedDependent({id: dependentId, user, profile, records});

    return (
        <AsyncContent loading={loading} error={error}>
            {dependent ? <OwnerDependentDetails dependent={dependent} onBack={() => navigate(paths.home)}/>
                : <Navigate to={paths.dependents} replace state={profileUnavailableState}/>}
        </AsyncContent>
    );
};

export default DependentDetailsPage;

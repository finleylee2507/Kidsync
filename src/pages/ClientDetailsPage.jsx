import React from "react";
import {Navigate, useNavigate, useParams, useSearchParams} from "react-router-dom";
import AsyncContent from "../components/AsyncContent";
import ClientProfile from "../features/care/components/ClientProfile";
import {useDependentRecords} from "../features/dependents/hooks/useDependentRecords";
import {resolveClientAccess} from "../features/sharing/model/access";
import {useSession} from "../hooks/useSession";
import {paths, profileUnavailableState} from "../routes/paths";

const ClientDetailsPage = () => {
    const {dependentId} = useParams();
    const [search] = useSearchParams();
    const navigate = useNavigate();
    const {profile} = useSession();
    const {records, loading, error} = useDependentRecords();
    const access = resolveClientAccess({id: dependentId, profile, records});

    return (
        <AsyncContent loading={loading} error={error}>
            {access ? <ClientProfile {...access} showEmergency={search.get("view") === "emergency"}
                onBack={() => navigate(paths.clients)}/>
                : <Navigate to={paths.clients} replace state={profileUnavailableState}/>}
        </AsyncContent>
    );
};

export default ClientDetailsPage;

import React from "react";
import {Navigate, useNavigate, useParams, useSearchParams} from "react-router-dom";
import AsyncContent from "../components/AsyncContent";
import SharedChildProfile from "../components/SharedChildProfile";
import {useSharedChildren} from "../hooks/useSharedChildren";
import {resolveSharedChild} from "../helpers/childSelectors";
import {useSession} from "../hooks/useSession";
import {paths, profileUnavailableState} from "../routes/paths";

const SharedChildPage = () => {
    const {dependentId} = useParams();
    const [search] = useSearchParams();
    const navigate = useNavigate();
    const {profile} = useSession();
    const {records, loading} = useSharedChildren(profile);
    const access = resolveSharedChild({id: dependentId, profile, records});

    return (
        <AsyncContent loading={loading}>
            {access ? <SharedChildProfile {...access} showEmergency={search.get("view") === "emergency"}
                onBack={() => navigate(paths.clients)}/>
                : <Navigate to={paths.clients} replace state={profileUnavailableState}/>}
        </AsyncContent>
    );
};

export default SharedChildPage;

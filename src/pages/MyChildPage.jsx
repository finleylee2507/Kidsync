import React from "react";
import {Navigate, useNavigate, useParams} from "react-router-dom";
import AsyncContent from "../components/AsyncContent";
import MyChildProfile from "../components/MyChildProfile";
import {useMyChildren} from "../hooks/useMyChildren";
import {resolveMyChild} from "../helpers/childSelectors";
import {useSession} from "../hooks/useSession";
import {paths, profileUnavailableState} from "../routes/paths";

const MyChildPage = () => {
    const {dependentId} = useParams();
    const navigate = useNavigate();
    const {profile} = useSession();
    const {records, loading} = useMyChildren(profile);
    const dependent = resolveMyChild({id: dependentId, profile, records});

    return (
        <AsyncContent loading={loading}>
            {dependent ? <MyChildProfile dependent={dependent} onBack={() => navigate(paths.dependents)}/>
                : <Navigate to={paths.dependents} replace state={profileUnavailableState}/>}
        </AsyncContent>
    );
};

export default MyChildPage;

import React from "react";
import {useLocation} from "react-router-dom";
import AsyncContent from "../components/AsyncContent";
import SharedChildrenList from "../components/SharedChildrenList";
import {useSharedChildren} from "../hooks/useSharedChildren";
import {useSession} from "../hooks/useSession";

const SharedWithMePage = () => {
    const {profile} = useSession();
    const {records, loading} = useSharedChildren(profile);
    const notice = useLocation().state?.routeNotice;

    return (
        <AsyncContent loading={loading}>
            <SharedChildrenList profile={profile} records={records} notice={notice}/>
        </AsyncContent>
    );
};

export default SharedWithMePage;

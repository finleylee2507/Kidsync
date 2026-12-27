import React from "react";
import {useLocation} from "react-router-dom";
import AsyncContent from "../components/AsyncContent";
import ClientsList from "../features/care/components/ClientsList";
import {useSharedRecords} from "../features/care/hooks/useSharedRecords";
import {useSession} from "../hooks/useSession";

const ClientsPage = () => {
    const {profile} = useSession();
    const {records, loading} = useSharedRecords(profile);
    const notice = useLocation().state?.routeNotice;

    return (
        <AsyncContent loading={loading}>
            <ClientsList profile={profile} records={records} notice={notice}/>
        </AsyncContent>
    );
};

export default ClientsPage;

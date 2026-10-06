import React from "react";
import {useLocation} from "react-router-dom";
import AsyncContent from "../components/AsyncContent";
import ClientsList from "../features/care/components/ClientsList";
import {useDependentRecords} from "../features/dependents/hooks/useDependentRecords";
import {useSession} from "../hooks/useSession";

const ClientsPage = () => {
    const {profile} = useSession();
    const {records, loading, error} = useDependentRecords();
    const notice = useLocation().state?.routeNotice;

    return (
        <AsyncContent loading={loading} error={error}>
            <ClientsList profile={profile} records={records} notice={notice}/>
        </AsyncContent>
    );
};

export default ClientsPage;

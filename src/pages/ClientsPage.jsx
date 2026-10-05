import React from "react";
import {useLocation} from "react-router-dom";
import AsyncContent from "../components/AsyncContent";
import ClientsList from "../features/care/components/ClientsList";
import {useDependentRecords} from "../features/dependents/hooks/useDependentRecords";
import {useSession} from "../hooks/useSession";
import {paths} from "../routes/paths";

const ClientsPage = () => {
    const {user, allUsers} = useSession();
    const {records, loading, error} = useDependentRecords();
    const notice = useLocation().state?.routeNotice;

    return (
        <AsyncContent loading={loading} error={error}>
            <ClientsList user={user} allUsers={allUsers} allDependents={records} notice={notice}
                hrefFor={paths.client} emergencyHrefFor={(id) => `${paths.client(id)}?view=emergency`}/>
        </AsyncContent>
    );
};

export default ClientsPage;

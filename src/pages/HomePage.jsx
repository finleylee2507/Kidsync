import React from "react";
import {Space} from "@mantine/core";
import AsyncContent from "../components/AsyncContent";
import OwnedDependentsSection from "../features/dependents/components/OwnedDependentsSection";
import InCareSection from "../features/care/components/InCareSection";
import {useDependentRecords} from "../features/dependents/hooks/useDependentRecords";
import {useSession} from "../hooks/useSession";

const HomePage = () => {
    const {profile} = useSession();
    const {records, loading, error} = useDependentRecords();

    return (
        <AsyncContent loading={loading} error={error}>
            <OwnedDependentsSection profile={profile} records={records}/>
            <Space h={40}/>
            <InCareSection profile={profile} records={records}/>
        </AsyncContent>
    );
};

export default HomePage;

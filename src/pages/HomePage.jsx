import React from "react";
import {Space} from "@mantine/core";
import AsyncContent from "../components/AsyncContent";
import OwnedDependentsSection from "../features/dependents/components/OwnedDependentsSection";
import InCareSection from "../features/care/components/InCareSection";
import {useSharedRecords} from "../features/care/hooks/useSharedRecords";
import {useOwnedRecords} from "../features/dependents/hooks/useOwnedRecords";
import {useSession} from "../hooks/useSession";

const HomePage = () => {
    const {profile} = useSession();
    const owned = useOwnedRecords(profile);
    const shared = useSharedRecords(profile);

    return (
        <AsyncContent loading={owned.loading || shared.loading}>
            <OwnedDependentsSection profile={profile} records={owned.records}/>
            <Space h={40}/>
            <InCareSection profile={profile} records={shared.records}/>
        </AsyncContent>
    );
};

export default HomePage;

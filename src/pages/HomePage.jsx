import React from "react";
import {Space} from "@mantine/core";
import AsyncContent from "../components/AsyncContent";
import MyChildrenSection from "../components/MyChildrenSection";
import InCareSection from "../components/InCareSection";
import {useSharedChildren} from "../hooks/useSharedChildren";
import {useMyChildren} from "../hooks/useMyChildren";
import {useSession} from "../hooks/useSession";

const HomePage = () => {
    const {profile} = useSession();
    const owned = useMyChildren(profile);
    const shared = useSharedChildren(profile);

    return (
        <AsyncContent loading={owned.loading || shared.loading}>
            <MyChildrenSection profile={profile} records={owned.records}/>
            <Space h={40}/>
            <InCareSection profile={profile} records={shared.records}/>
        </AsyncContent>
    );
};

export default HomePage;

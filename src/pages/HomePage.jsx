import React from "react";
import {Container} from "@mantine/core";
import {useMediaQuery} from "@mantine/hooks";
import AsyncContent from "../components/AsyncContent";
import OwnedDependentsSection from "../features/dependents/components/OwnedDependentsSection";
import InCareSection from "../features/care/components/InCareSection";
import {useDependentRecords} from "../features/dependents/hooks/useDependentRecords";
import {useSession} from "../hooks/useSession";
import {paths} from "../routes/paths";

const useHomeCardSpan = () => {
    const small = useMediaQuery("(max-width:700px)");
    const medium = useMediaQuery("(max-width:1200px)");
    const large = useMediaQuery("(min-width:1800px)");
    if (large) {
        return 3;
    }
    if (small) {
        return 12;
    }
    if (medium) {
        return 6;
    }

    return 4;
};

const HomePage = () => {
    const {profile} = useSession();
    const {records, loading, error} = useDependentRecords();
    const cardSpan = useHomeCardSpan();

    return (
        <AsyncContent loading={loading} error={error}>
            <Container fluid sx={{backgroundColor: "#e7e5f4", height: "100%", minHeight: "100vh"}}>
                <OwnedDependentsSection profile={profile} records={records} cardSpan={cardSpan}
                    hrefFor={paths.dependent}/>
                <InCareSection profile={profile} records={records} cardSpan={cardSpan}
                    hrefFor={paths.client} emergencyHrefFor={(id) => `${paths.client(id)}?view=emergency`}/>
            </Container>
        </AsyncContent>
    );
};

export default HomePage;

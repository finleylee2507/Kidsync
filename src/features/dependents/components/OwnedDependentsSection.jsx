import React from "react";
import {Button} from "@mantine/core";
import {Link} from "react-router-dom";
import CardGrid from "../../../components/CardGrid";
import EmptyState from "../../../components/EmptyState";
import SectionHeading from "../../../components/SectionHeading";
import DependentCard from "./DependentCard";
import emptyState from "../../../assets/images/empty_state1.png";
import {selectOwnedDependentIDs} from "../model/selectors";
import {paths} from "../../../routes/paths";

const OwnedDependentsSection = ({profile, records}) => {
    const ids = selectOwnedDependentIDs(profile, records);

    return (
        <>
            <SectionHeading>My Children</SectionHeading>
            {ids.length > 0 ? (
                <CardGrid>
                    {ids.map((id) => <DependentCard key={id} dependent={records[id]} isOnHomePage/>)}
                </CardGrid>
            ) : (
                <EmptyState
                    compact
                    image={emptyState}
                    title="No children yet"
                    text="Add a child to keep their care details in one place."
                    action={<Button component={Link} to={paths.createDependent}>Add Child</Button>}
                />
            )}
        </>
    );
};

export default OwnedDependentsSection;

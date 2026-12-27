import React from "react";
import {Button} from "@mantine/core";
import {Link} from "react-router-dom";
import CardGrid from "./CardGrid";
import EmptyState from "./EmptyState";
import SectionHeading from "./SectionHeading";
import MyChildCard from "./MyChildCard";
import emptyState from "../assets/images/empty_state1.png";
import {selectMyChildIDs} from "../helpers/childSelectors";
import {paths} from "../routes/paths";

const MyChildrenSection = ({profile, records}) => {
    const ids = selectMyChildIDs(profile, records);

    return (
        <>
            <SectionHeading>My Children</SectionHeading>
            {ids.length > 0 ? (
                <CardGrid>
                    {ids.map((id) => <MyChildCard key={id} dependent={records[id]} isOnHomePage/>)}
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

export default MyChildrenSection;

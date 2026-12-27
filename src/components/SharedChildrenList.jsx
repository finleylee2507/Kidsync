import React from "react";
import CardGrid from "./CardGrid";
import EmptyState from "./EmptyState";
import RouteNotice from "./RouteNotice";
import SectionHeading from "./SectionHeading";
import SharedChildCard from "./SharedChildCard";
import emptyState from "../assets/images/empty_state3.png";
import {selectSharedChildIDs} from "../helpers/childSelectors";

const SharedChildrenList = ({profile, records, notice}) => {
    const ids = selectSharedChildIDs(profile, records);

    return (
        <>
            <RouteNotice message={notice}/>
            <SectionHeading>Shared with Me</SectionHeading>
            {ids.length === 0 ? (
                <EmptyState
                    image={emptyState}
                    title="Nothing shared with you yet"
                    text="When a parent shares a child's profile with you, it will appear here."
                />
            ) : (
                <CardGrid>
                    {ids.map((id) => <SharedChildCard key={id} client={records[id]} profile={profile}/>)}
                </CardGrid>
            )}
        </>
    );
};

export default SharedChildrenList;

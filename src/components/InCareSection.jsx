import React from "react";
import CardGrid from "./CardGrid";
import EmptyState from "./EmptyState";
import SectionHeading from "./SectionHeading";
import SharedChildCard from "./SharedChildCard";
import emptyState from "../assets/images/empty_state2.png";
import {selectInCareIDs} from "../helpers/childSelectors";

const InCareSection = ({profile, records}) => {
    const ids = selectInCareIDs(profile, records);

    return (
        <>
            <SectionHeading>In My Care</SectionHeading>
            {ids.length > 0 ? (
                <CardGrid>
                    {ids.map((id) => <SharedChildCard key={id} client={records[id]} profile={profile}/>)}
                </CardGrid>
            ) : (
                <EmptyState
                    compact
                    image={emptyState}
                    title="No one in your care right now"
                    text="Children you pick up will appear here."
                />
            )}
        </>
    );
};

export default InCareSection;

import React from "react";
import CardGrid from "../../../components/CardGrid";
import EmptyState from "../../../components/EmptyState";
import SectionHeading from "../../../components/SectionHeading";
import ClientCard from "./ClientCard";
import emptyState from "../../../assets/images/empty_state2.png";
import {selectInCareIDs} from "../model/selectors";

const InCareSection = ({profile, records}) => {
    const ids = selectInCareIDs(profile, records);

    return (
        <>
            <SectionHeading>In My Care</SectionHeading>
            {ids.length > 0 ? (
                <CardGrid>
                    {ids.map((id) => <ClientCard key={id} client={records[id]} profile={profile}/>)}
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

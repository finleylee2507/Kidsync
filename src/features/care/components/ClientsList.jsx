import React from "react";
import CardGrid from "../../../components/CardGrid";
import EmptyState from "../../../components/EmptyState";
import RouteNotice from "../../../components/RouteNotice";
import SectionHeading from "../../../components/SectionHeading";
import ClientCard from "./ClientCard";
import emptyState from "../../../assets/images/empty_state3.png";
import {selectVisibleClientIDs} from "../model/selectors";

const ClientsList = ({profile, records, notice}) => {
    const ids = selectVisibleClientIDs(profile, records);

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
                    {ids.map((id) => <ClientCard key={id} client={records[id]} profile={profile}/>)}
                </CardGrid>
            )}
        </>
    );
};

export default ClientsList;

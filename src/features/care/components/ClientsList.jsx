import React from "react";
import CardGrid from "../../../components/CardGrid";
import EmptyState from "../../../components/EmptyState";
import RouteNotice from "../../../components/RouteNotice";
import SectionHeading from "../../../components/SectionHeading";
import ClientCard from "./ClientCard";
import emptyState from "../../../assets/images/empty_state3.png";
import {selectVisibleClientLinks} from "../model/selectors";

const ClientsList = ({profile, records, notice}) => {
    const clients = selectVisibleClientLinks(profile, records);

    return (
        <>
            <RouteNotice message={notice}/>
            <SectionHeading>Shared with Me</SectionHeading>
            {clients.length === 0 ? (
                <EmptyState
                    image={emptyState}
                    title="Nothing shared with you yet"
                    text="When a parent shares a child's profile with you, it will appear here."
                />
            ) : (
                <CardGrid>
                    {clients.map(({id}) => <ClientCard key={id} client={records[id]} profile={profile}/>)}
                </CardGrid>
            )}
        </>
    );
};

export default ClientsList;

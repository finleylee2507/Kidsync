import React from "react";
import {Box, Container, Grid, Image, Text} from "@mantine/core";
import {useMediaQuery} from "@mantine/hooks";
import ClientCard from "./ClientCard";
import RouteNotice from "../../../components/RouteNotice";
import emptyState from "../../../assets/images/empty_state3.png";
import {selectProfile} from "../../account/model/selectors";
import {selectVisibleClientLinks, toCareViewer} from "../model/selectors";

// Caretaker view: every child the user has been given access to.
// Derived from the newest props on every render (no copied state).
const ClientsList = ({user, allUsers, allDependents, notice, hrefFor, emergencyHrefFor}) => {
    const isMobile = useMediaQuery("(max-width:850px)");

    const currentUser = selectProfile(user, allUsers);
    const visibleClients = selectVisibleClientLinks(currentUser, allDependents);
    const careViewer = toCareViewer(currentUser);

    if (visibleClients.length === 0) {
        return (
            <Container
                fluid
                sx={{
                    backgroundColor: "#e7e5f4",
                    height: "100%",
                    minHeight: "calc(100vh - 0px)",
                }}
            >
                <RouteNotice message={notice}/>
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        alignItems: "center",
                    }}
                >
                    <Image
                        src={emptyState}
                        height={300}
                        width={300}
                        fit="contain"
                        alt="No client"
                        sx={{
                            opacity: 0.8,
                        }}
                    />
                    <Text fz="xl" fw={500} mt={20}>
                        No client...
                    </Text>
                    <Text fz="md" fw={400} c="#6d757c" mt={10}>
                        You don't have any client. When one is assigned to you, he/she will
                        show up here.
                    </Text>
                </Box>
            </Container>
        );
    }

    return (
        <Container
            fluid
            sx={{
                backgroundColor: "#EEE1C4",
                height: "100%",
                minHeight: "calc(100vh - 0px)",
            }}
        >
            <RouteNotice message={notice}/>
            <Container py="xl">
                <Grid>
                    {visibleClients.map((client) => (
                        <Grid.Col span={isMobile ? 12 : 6} key={client.id}>
                            <ClientCard
                                client={allDependents[client.id]}
                                href={hrefFor(client.id)}
                                emergencyHref={emergencyHrefFor(client.id)}
                                currentUser={careViewer}
                                isOnHomePage={false}
                            />
                        </Grid.Col>
                    ))}
                </Grid>
            </Container>
        </Container>
    );
};

export default ClientsList;

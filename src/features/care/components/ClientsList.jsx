import React from "react";
import {Box, Container, Grid, Image, Text} from "@mantine/core";
import {useMediaQuery} from "@mantine/hooks";
import ClientCard from "./ClientCard";
import RouteNotice from "../../../components/RouteNotice";
import emptyState from "../../../assets/images/empty_state3.png";
import {selectVisibleClientLinks} from "../model/selectors";

const ClientsList = ({profile, records, notice}) => {
    const isMobile = useMediaQuery("(max-width:850px)");
    const clients = selectVisibleClientLinks(profile, records);

    return (
        <Container fluid sx={{backgroundColor: clients.length ? "#EEE1C4" : "#e7e5f4", height: "100%", minHeight: "100vh"}}>
            <RouteNotice message={notice}/>
            {clients.length === 0 ? (
                <Box sx={{display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center"}}>
                    <Image src={emptyState} height={300} width={300} fit="contain" alt="No client" sx={{opacity: 0.8}}/>
                    <Text fz="xl" fw={500} mt={20}>
                        No client...
                    </Text>
                    <Text fz="md" fw={400} c="#6d757c" mt={10}>
                        You don't have any client. When one is assigned to you, he/she will
                        show up here.
                    </Text>
                </Box>
            ) : (
                <Container py="xl">
                    <Grid>
                        {clients.map((client) => (
                            <Grid.Col span={isMobile ? 12 : 6} key={client.id}>
                                <ClientCard client={records[client.id]} profile={profile}/>
                            </Grid.Col>
                        ))}
                    </Grid>
                </Container>
            )}
        </Container>
    );
};

export default ClientsList;

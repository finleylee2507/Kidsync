import React from "react";
import {Container, Grid, Image, Text} from "@mantine/core";
import SectionHeading from "../../../components/SectionHeading";
import ClientCard from "./ClientCard";
import emptyState from "../../../assets/images/empty_state2.png";
import {selectInCareIDs, toCareViewer} from "../model/selectors";

const InCareSection = ({profile, records, cardSpan, hrefFor, emergencyHrefFor}) => {
    const ids = selectInCareIDs(profile, records);
    const viewer = toCareViewer(profile);

    return (
        <>
            <SectionHeading>In My Care</SectionHeading>
            <Container fluid mx={0}>
                {ids.length > 0 ? (
                    <Grid>
                        {ids.map((id) => <Grid.Col span={cardSpan} key={id}>
                            <ClientCard client={records[id]} currentUser={viewer} isOnHomePage
                                href={hrefFor(id)} emergencyHref={emergencyHrefFor(id)}/>
                        </Grid.Col>)}
                    </Grid>
                ) : (
                    <Grid>
                        <Grid.Col>
                            <Image src={emptyState} height={300} width="100%" maw={300} fit="contain"
                                alt="No one in care" sx={{opacity: 0.8}}/>
                        </Grid.Col>
                        <Grid.Col>
                            <Text fz="xl" fw={500} ml={60} mt={-30}>You have no one in your care...</Text>
                            <Text fz="md" fw={400} c="#6d757c" mt={10} mb={20}>
                                When you pick up a client, he/she will show up here.
                            </Text>
                        </Grid.Col>
                    </Grid>
                )}
            </Container>
        </>
    );
};

export default InCareSection;

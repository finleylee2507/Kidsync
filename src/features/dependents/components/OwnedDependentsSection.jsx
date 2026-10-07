import React from "react";
import {Container, Grid, Image, Text} from "@mantine/core";
import SectionHeading from "../../../components/SectionHeading";
import DependentCard from "./DependentCard";
import emptyState from "../../../assets/images/empty_state1.png";
import {selectOwnedDependentIDs} from "../model/selectors";

const OwnedDependentsSection = ({profile, records, cardSpan}) => {
    const ids = selectOwnedDependentIDs(profile, records);

    return (
        <>
            <SectionHeading>My Dependents</SectionHeading>
            <Container fluid mx={0}>
                {ids.length > 0 ? (
                    <Grid>
                        {ids.map((id) => (
                            <Grid.Col span={cardSpan} key={id}>
                                <DependentCard dependent={records[id]} isOnHomePage/>
                            </Grid.Col>
                        ))}
                    </Grid>
                ) : (
                    <Grid>
                        <Grid.Col>
                            <Image src={emptyState} height={300} width="100%" maw={300} fit="contain"
                                alt="No dependent" sx={{opacity: 0.8}} ml={20}/>
                        </Grid.Col>
                        <Grid.Col>
                            <Text fz="xl" fw={500} ml={60} mt={-50}>You have no dependent...</Text>
                            <Text fz="md" fw={400} c="#6d757c" mt={10}>
                                When you create a dependent, he/she will show up here.
                            </Text>
                        </Grid.Col>
                    </Grid>
                )}
            </Container>
        </>
    );
};

export default OwnedDependentsSection;

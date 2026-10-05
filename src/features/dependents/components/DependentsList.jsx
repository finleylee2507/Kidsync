import React from "react";
import {Box, Container, Grid, Image, Text} from "@mantine/core";
import {useMediaQuery} from "@mantine/hooks";
import DependentCard from "./DependentCard";
import emptyState from "../../../assets/images/empty_state1.png";

// Rendering only. The page selects records and coordinates sharing/delete actions.
const DependentsList = ({dependents, hrefFor, editHrefFor,
    onRequestShare, onRequestManageAccess, onRequestDelete}) => {
    const isMobile = useMediaQuery("(max-width:850px)");

    if (dependents.length === 0) {
        return (
            <Box sx={{display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center"}}>
                <Image src={emptyState} height={300} width={300} fit="contain" alt="No dependent" sx={{opacity: 0.8}}/>
                <Text fz="xl" fw={500}>No dependent...</Text>
                <Text fz="md" fw={400} c="#6d757c" mt={10}>
                    You don't have any dependent. Go create one above!
                </Text>
            </Box>
        );
    }

    return (
        <Container py="xl">
            <Grid>
                {dependents.map((dependent) => (
                    <Grid.Col span={isMobile ? 12 : 6} key={dependent.id}>
                        <DependentCard dependent={dependent} showAll href={hrefFor(dependent.id)}
                            editHref={editHrefFor(dependent.id)} onRequestShare={onRequestShare}
                            onRequestManageAccess={onRequestManageAccess} onRequestDelete={onRequestDelete}/>
                    </Grid.Col>
                ))}
            </Grid>
        </Container>
    );
};

export default DependentsList;

import React from "react";
import {Button, Container, Text, Title} from "@mantine/core";
import {Link} from "react-router-dom";
import {paths} from "../routes/paths";

const NotFoundPage = () => (
    <Container py="xl">
        <Title order={1}>Page not found</Title>
        <Text my="md">This page does not exist. You can return to Home.</Text>
        <Button component={Link} to={paths.home}>Go to Home</Button>
    </Container>
);

export default NotFoundPage;

import React from "react";
import {Container, Text} from "@mantine/core";
import {Link} from "react-router-dom";
import {paths} from "../../routes/paths";

const ErrorState = () => (
    <Container py="xl" role="alert">
        <Text size="xl" weight={600}>Could not load your information</Text>
        <Text mt="md">Refresh the page to try again, or return to sign in.</Text>
        <Link to={paths.signIn}>Return to sign in</Link>
    </Container>
);

export default ErrorState;

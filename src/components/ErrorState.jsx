import React from "react";
import {Container, Text} from "@mantine/core";
import {Link} from "react-router-dom";

const ErrorState = ({title = "Could not load your information", children,
    actionHref = "/", actionLabel = "Return to sign in"}) => (
    <Container py="xl" role="alert">
        <Text size="xl" weight={600}>{title}</Text>
        <Text mt="md">{children || "Refresh the page to try again, or return to sign in."}</Text>
        <Link to={actionHref}>{actionLabel}</Link>
    </Container>
);

export default ErrorState;

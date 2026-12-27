import React from "react";
import {Container, Loader, Text} from "@mantine/core";

const LoadingState = ({message = "Loading care information..."}) => (
    <Container py="xl" role="status" aria-live="polite">
        <Loader aria-hidden="true"/>
        <Text mt="md">{message}</Text>
    </Container>
);

export default LoadingState;

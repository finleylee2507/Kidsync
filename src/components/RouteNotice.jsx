import React from "react";
import {Alert} from "@mantine/core";

const RouteNotice = ({message}) => {
    if (!message) {
        return null;
    }

    return <Alert title="Profile unavailable" role="alert" my="md">{message}</Alert>;
};

export default RouteNotice;

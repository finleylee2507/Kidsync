import React from "react";
import {Alert} from "@mantine/core";

const RouteNotice = ({message, title = "Profile unavailable"}) => {
    if (typeof message !== "string") {
        return null;
    }

    return <Alert title={title} role="alert" my="md">{message}</Alert>;
};

export default RouteNotice;

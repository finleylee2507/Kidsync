import React from "react";
import {Group, Title} from "@mantine/core";

const SectionHeading = ({children, action}) => (
    <Group position="apart" mb={24}>
        <Title order={1} size={28} color="brand">{children}</Title>
        {action}
    </Group>
);

export default SectionHeading;

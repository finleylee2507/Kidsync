import React from "react";
import {Accordion, Text} from "@mantine/core";

const DetailSection = ({value, title, hasAccess = true, children}) => {
    return (
        <Accordion.Item value={value}>
            <Accordion.Control>{title}</Accordion.Control>
            <Accordion.Panel>
                {hasAccess ? (
                    children
                ) : (
                    <Text c="dimmed">You do not have access to this information.</Text>
                )}
            </Accordion.Panel>
        </Accordion.Item>
    );
};

export default DetailSection;

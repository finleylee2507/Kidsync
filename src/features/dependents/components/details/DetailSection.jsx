import React from "react";
import {Accordion, Text} from "@mantine/core";

export const RESTRICTED_MESSAGE = "You do not have access to this information.";

// One accordion section. Without access, the body explains the restriction.
const DetailSection = ({value, title, hasAccess = true, children}) => {
    return (
        <Accordion.Item value={value}>
            <Accordion.Control>{title}</Accordion.Control>
            <Accordion.Panel>
                {hasAccess ? (
                    children
                ) : (
                    <Text fz="xl" fw="700">
                        {RESTRICTED_MESSAGE}
                    </Text>
                )}
            </Accordion.Panel>
        </Accordion.Item>
    );
};

export default DetailSection;

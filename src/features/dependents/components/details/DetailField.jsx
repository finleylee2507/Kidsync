import React from "react";
import {Text} from "@mantine/core";

// One labeled value. Emergency labels use the original red color.
const DetailField = ({label, labelColor, children}) => {
    return (
        <div>
            <Text fz="lg" fw="500" mt="2rem" color={labelColor}>
                {label}
            </Text>
            {children}
        </div>
    );
};

// Plain text value with the original leading space.
export const DetailValue = ({value, padded = true}) => {
    if (!padded) {
        return <Text>{value}</Text>;
    }

    return <Text> {value}</Text>;
};

export default DetailField;

import React from "react";
import {SimpleGrid} from "@mantine/core";

// Two columns on wide screens, one column from the md breakpoint down.
const DetailFieldGrid = ({cols = 2, children}) => {
    return (
        <SimpleGrid cols={cols} breakpoints={[{maxWidth: "md", cols: 1}]}>
            {children}
        </SimpleGrid>
    );
};

export default DetailFieldGrid;

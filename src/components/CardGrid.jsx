import React from "react";
import {SimpleGrid} from "@mantine/core";

const CardGrid = ({children}) => (
    <SimpleGrid cols={3} spacing={24} breakpoints={[{maxWidth: 1000, cols: 2}, {maxWidth: 660, cols: 1}]}>
        {children}
    </SimpleGrid>
);

export default CardGrid;

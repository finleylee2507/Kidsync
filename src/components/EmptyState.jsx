import React from "react";
import {Group, Image, Paper, Stack, Text} from "@mantine/core";

// `compact` is the small card used on Home. The other pages center a bigger picture.
const EmptyState = ({image, title, text, action, compact = false}) => {
    if (compact) {
        return (
            <Paper p="lg" radius="md">
                <Group noWrap spacing={24}>
                    <Image src={image} width={120} height={120} fit="contain" alt=""/>
                    <div>
                        <Text fz="lg" fw={600}>{title}</Text>
                        <Text c="#6d757c" mb={action ? "md" : 0}>{text}</Text>
                        {action}
                    </div>
                </Group>
            </Paper>
        );
    }

    return (
        <Stack align="center" spacing="xs" py="xl">
            <Image src={image} width={220} height={220} fit="contain" alt=""/>
            <Text fz="xl" fw={600} ta="center">{title}</Text>
            <Text c="#6d757c" ta="center">{text}</Text>
            {action}
        </Stack>
    );
};

export default EmptyState;

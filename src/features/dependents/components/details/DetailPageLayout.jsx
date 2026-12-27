import React from "react";
import {Avatar, Button, Container, Group, Text, Title} from "@mantine/core";
import {ArrowLeft} from "tabler-icons-react";

const DetailPageLayout = ({child, onBack, children}) => {
    const {firstName, lastName, profilePic} = child.basic;

    return (
        <Container p={0}>
            <Button variant="subtle" compact leftIcon={<ArrowLeft size={18}/>} onClick={onBack}>
                Back
            </Button>

            <Group noWrap my={20}>
                <Avatar
                    src={profilePic?.fileLink}
                    alt={`Photo of ${firstName} ${lastName}`}
                    size={94}
                    radius="md"
                    styles={(theme) => ({
                        placeholder: {
                            backgroundColor: "#EEE1C4",
                            color: theme.fn.primaryColor(),
                            fontFamily: theme.headings.fontFamily,
                            fontWeight: 400,
                        },
                    })}
                >
                    {firstName.charAt(0)}
                </Avatar>
                <div>
                    <Text fz="sm" fw={600} c="dimmed">Child profile</Text>
                    <Title order={1} size={28}>{`${firstName} ${lastName}`}</Title>
                </div>
            </Group>

            {children}
        </Container>
    );
};

export default DetailPageLayout;

import React from "react";
import {Button, Card, createStyles, Group, Image, Text} from "@mantine/core";
import {Link, useNavigate} from "react-router-dom";
import styles from "./ClientCard.module.css";
import useCareActions from "../hooks/useCareActions";

const useStyles = createStyles((theme) => ({
    card: {
        backgroundColor:
            theme.colorScheme === "dark" ? theme.colors.dark[7] : theme.white,
        transition: "transform 150ms ease, box-shadow 150ms ease",

        "&:hover": {
            transform: "scale(1.01)",
            boxShadow: theme.shadows.md,
        },

        cursor: "pointer",
    },

    imageSection: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderBottom: `1px solid ${
            theme.colorScheme === "dark" ? theme.colors.dark[4] : theme.colors.gray[3]
        }`,
    },

    label: {
        marginBottom: theme.spacing.xs,
        lineHeight: 1,
        fontWeight: 700,
        fontSize: theme.fontSizes.xs,
        letterSpacing: -0.25,
        textTransform: "uppercase",
    },

    section: {
        padding: theme.spacing.md,
        borderTop: `1px solid ${
            theme.colorScheme === "dark" ? theme.colors.dark[4] : theme.colors.gray[3]
        }`,
    },

    icon: {
        marginRight: 5,
        color:
            theme.colorScheme === "dark"
                ? theme.colors.dark[2]
                : theme.colors.gray[5],
    },
}));

// Home cards keep their desktop 20rem size and 2rem margins, but shrink the
// side margins (then the card) when a phone column is narrower than 24rem.
const homeCardStyle = {
    width: "20rem",
    maxWidth: "100%",
    margin: "2rem clamp(0px, calc((100% - 20rem) / 2), 2rem)",
};

const ClientCard = ({
                        client,
                        href,
                        emergencyHref,
                        currentUser,
                        isOnHomePage,
                    }) => {
    const {classes, theme} = useStyles();
    const navigate = useNavigate();

    const {pending, isInCare, pickUp, dropOff} = useCareActions({clientId: client.id, currentUser});

    //handle click card
    const handleViewClient = (client) => {
        navigate(href);
    };

    const handleEmergencyClick = (client) => {
        navigate(emergencyHref);
    };

    // try to find out how old is this kid
    const birthday = new Date(client.basic.birthday);
    const age = parseInt(
        (new Date().getTime() - birthday.getTime()) / (1000 * 60 * 60 * 24 * 365)
    );

    return (
        <div
            className={styles.clientContainer}
            style={
                !isOnHomePage
                    ? {maxWidth: "25rem", margin: "0 auto"}
                    : homeCardStyle
            }
        >
            <Card
                withBorder
                radius="md"
                className={classes.card}
                onClick={() => {
                    handleViewClient(client);
                }}
            >
                <Card.Section className={classes.imageSection}>
                    <Image
                        src={
                            client.basic.profilePic && client.basic.profilePic !== "N/A"
                                ? client.basic.profilePic.fileLink
                                : "https://upload.wikimedia.org/wikipedia/commons/7/7c/Profile_avatar_placeholder_large.png?20150327203541"
                        }
                        alt="Kid's image"
                        width="100%"
                        height={350}
                    />
                </Card.Section>
                <Group position="apart" mt="md">
                    <div>
                        {/* A real link, so keyboard users can open the details too. */}
                        <Text
                            component={Link}
                            to={href}
                            weight={500}
                            onClick={(event) => event.stopPropagation()}
                        >
                            {`${client.basic.firstName} ${client.basic.lastName}`}
                        </Text>
                        <Text size="xs" color="dimmed">
                            {age} years old
                        </Text>
                    </div>
                    {/* <Badge variant="outline">{client.basic.relationship}</Badge> */}
                </Group>

                <Card.Section className={classes.section}>
                    <Group spacing={30}>
                        <Button
                            radius="md"
                            sx={{
                                flex: 1,
                                backgroundColor: "#FF7676",
                                "&:not([data-disabled])": theme.fn.hover({
                                    opacity: 0.7,
                                }),
                            }}
                            onClick={(event) => {
                                event.stopPropagation();
                                handleEmergencyClick(client);
                            }}
                        >
                            Emergency info
                        </Button>
                        {!isInCare ? (
                            <Button
                                radius="md"
                                style={{
                                    flex: 1,
                                    backgroundColor: "green",
                                }}
                                onClick={(event) => {
                                    event.stopPropagation();
                                    pickUp();
                                }}
                                disabled={pending}
                                loading={pending}
                            >
                                Pick Up
                            </Button>
                        ) : (
                            <Button
                                radius="md"
                                style={{
                                    flex: 1,
                                    backgroundColor: "grey",
                                }}
                                onClick={(event) => {
                                    event.stopPropagation();
                                    dropOff();
                                }}
                                disabled={pending}
                                loading={pending}
                            >
                                Drop Off
                            </Button>
                        )}
                    </Group>
                </Card.Section>
            </Card>
        </div>
    );
};

export default ClientCard;

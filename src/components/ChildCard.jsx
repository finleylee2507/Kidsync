import React from "react";
import {Card, createStyles, Group, Image, Text} from "@mantine/core";
import {Link, useNavigate} from "react-router-dom";

const PLACEHOLDER_PHOTO =
    "https://upload.wikimedia.org/wikipedia/commons/7/7c/Profile_avatar_placeholder_large.png?20150327203541";

const MS_PER_YEAR = 1000 * 60 * 60 * 24 * 365;

// On Home, cards are 20rem wide with 2rem margins. On narrow phones the side
// margins shrink first, then the card.
const HOME_CARD_STYLE = {
    width: "20rem",
    maxWidth: "100%",
    margin: "2rem clamp(0px, calc((100% - 20rem) / 2), 2rem)",
};

// On the list pages, cards grow up to 25rem and stay centered.
const LIST_CARD_STYLE = {
    maxWidth: "25rem",
    margin: "0 auto",
};

const useStyles = createStyles((theme) => {
    const border = `1px solid ${theme.colorScheme === "dark" ? theme.colors.dark[4] : theme.colors.gray[3]}`;

    return {
        card: {
            backgroundColor: theme.colorScheme === "dark" ? theme.colors.dark[7] : theme.white,
            transition: "transform 150ms ease, box-shadow 150ms ease",
            cursor: "pointer",

            "&:hover": {
                transform: "scale(1.01)",
                boxShadow: theme.shadows.md,
            },
        },
        photo: {
            display: "flex",
            justifyContent: "center",
            borderBottom: border,
        },
        buttons: {
            padding: theme.spacing.md,
            borderTop: border,
        },
    };
});

// The photo card shared by the owner's dependents and a caretaker's clients.
// Clicking the card opens `href`.
// - photoAction: an optional control drawn on top of the photo
// - badge: an optional label next to the name
// - children: optional buttons for the bottom of the card
const ChildCard = ({child, href, isOnHomePage, photoAction, badge, children}) => {
    const {classes} = useStyles();
    const navigate = useNavigate();
    const {firstName, lastName, birthday, profilePic} = child.basic;
    const age = Math.floor((Date.now() - new Date(birthday).getTime()) / MS_PER_YEAR);

    return (
        <div style={isOnHomePage ? HOME_CARD_STYLE : LIST_CARD_STYLE}>
            <Card withBorder radius="md" className={classes.card} onClick={() => navigate(href)}>
                <Card.Section className={classes.photo}>
                    {/* A saved picture is an object with a fileLink; otherwise it is "N/A". */}
                    <Image
                        src={profilePic?.fileLink || PLACEHOLDER_PHOTO}
                        alt="Kid's image"
                        width="100%"
                        height={350}
                    />
                    {photoAction}
                </Card.Section>

                <Group position="apart" mt="md">
                    <div>
                        {/* A real link, so keyboard users can open the profile too. */}
                        <Text
                            component={Link}
                            to={href}
                            weight={500}
                            onClick={(event) => event.stopPropagation()}
                        >
                            {`${firstName} ${lastName}`}
                        </Text>
                        <Text size="xs" color="dimmed">
                            {age} years old
                        </Text>
                    </div>
                    {badge}
                </Group>

                {/* Clicks on the buttons should not also open the card. */}
                {children && (
                    <Card.Section className={classes.buttons} onClick={(event) => event.stopPropagation()}>
                        {children}
                    </Card.Section>
                )}
            </Card>
        </div>
    );
};

export default ChildCard;

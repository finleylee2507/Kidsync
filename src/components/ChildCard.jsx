import React from "react";
import {Card, Center, createStyles, Group, Image, Text} from "@mantine/core";
import {Link, useNavigate} from "react-router-dom";

const MS_PER_YEAR = 1000 * 60 * 60 * 24 * 365;
const PHOTO_HEIGHT = 280;

const useStyles = createStyles((theme) => {
    const border = `1px solid ${theme.colors.gray[3]}`;

    return {
        card: {
            boxShadow: "0 2px 8px rgba(37, 34, 56, 0.08)",
            transition: "transform 150ms ease, box-shadow 150ms ease",
            cursor: "pointer",

            "&:hover": {
                transform: "scale(1.01)",
                boxShadow: theme.shadows.md,
            },
        },
        photo: {
            position: "relative",
            borderBottom: border,
        },
        initial: {
            height: PHOTO_HEIGHT,
            backgroundColor: "#EEE1C4",
            color: theme.fn.primaryColor(),
            fontFamily: theme.headings.fontFamily,
            fontSize: 96,
        },
        buttons: {
            marginTop: theme.spacing.md,
            padding: theme.spacing.md,
            borderTop: border,
        },
    };
});

// Shared by the dependent and client cards. `children` are the buttons at the bottom.
const ChildCard = ({child, href, photoAction, badge, children}) => {
    const {classes} = useStyles();
    const navigate = useNavigate();
    const {firstName, lastName, birthday, profilePic} = child.basic;
    const fullName = `${firstName} ${lastName}`;
    const age = Math.floor((Date.now() - new Date(birthday).getTime()) / MS_PER_YEAR);

    return (
        <Card withBorder radius="md" className={classes.card} onClick={() => navigate(href)}>
            <Card.Section className={classes.photo}>
                {profilePic?.fileLink ? (
                    <Image src={profilePic.fileLink} alt={`Photo of ${fullName}`} height={PHOTO_HEIGHT}/>
                ) : (
                    <Center className={classes.initial} aria-hidden="true">{firstName.charAt(0)}</Center>
                )}
                {photoAction}
            </Card.Section>

            <Group position="apart" mt="md">
                <div>
                    <Text
                        component={Link}
                        to={href}
                        fz={18}
                        weight={600}
                        onClick={(event) => event.stopPropagation()}
                    >
                        {fullName}
                    </Text>
                    {/* Caretakers without access to Basic don't get the birthday. */}
                    {birthday && <Text size="sm" color="dimmed">{age} years old</Text>}
                </div>
                {badge}
            </Group>

            {/* Don't open the card when a button is clicked. */}
            {children && (
                <Card.Section className={classes.buttons} onClick={(event) => event.stopPropagation()}>
                    {children}
                </Card.Section>
            )}
        </Card>
    );
};

export default ChildCard;

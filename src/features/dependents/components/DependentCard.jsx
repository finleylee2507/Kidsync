import {ActionIcon, Badge, Button, Card, createStyles, Group, Image, Menu, Text,} from "@mantine/core";
import {Link, useNavigate} from "react-router-dom";
import {faAngleDown} from "@fortawesome/free-solid-svg-icons";
import {faTrashCan} from "@fortawesome/free-regular-svg-icons";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";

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

    badge: {
        color: "#6147FF",
        borderColor: "#6147FF",
    },
    manageAccessButton: {
        backgroundColor: "#6147FF",
        "&:not([data-disabled])": theme.fn.hover({
            backgroundColor: "#6147FF",
            opacity: 0.9,
        }),
    },

    updateAccessButton: {
        flex: 1,
        color: "#6147FF",
        borderColor: "#6147FF",
    },
    imageSection: {
        display: "flex",
        alignItems: "start",
        justifyContent: "center",
        borderBottom: `1px solid ${
            theme.colorScheme === "dark" ? theme.colors.dark[4] : theme.colors.gray[3]
        }`,
    },

    trashIcon: {
        position: "absolute",
        right: "2%",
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

const DependentCard = ({
                           dependent,
                           showAll,
                           href,
                           editHref,
                           onRequestShare,
                           onRequestManageAccess,
                           onRequestDelete,
                       }) => {
    const {classes, theme} = useStyles();
    const navigate = useNavigate();

    //handle click card
    const handleViewDependent = (dependent) => {
        navigate(href);
    };

    //handle click edit
    const handleEditDependent = (dependent, event) => {
        event.stopPropagation(); //prevent parent listener from firing
        navigate(editHref);
    };
    // try to find out how old is this kid
    const birthday = new Date(dependent.basic.birthday);
    const fullName = `${dependent.basic.firstName} ${dependent.basic.lastName}`;
    const age = parseInt(
        (new Date().getTime() - birthday.getTime()) / (1000 * 60 * 60 * 24 * 365)
    );

    return (
        <div
            style={
                showAll
                    ? {maxWidth: "25rem", margin: "0 auto"}
                    : homeCardStyle
            }
        >
            <Card
                withBorder
                radius="md"
                className={classes.card}
                onClick={() => {
                    handleViewDependent(dependent);
                }}
            >
                <Card.Section className={classes.imageSection}>
                    <Image
                        src={
                            dependent.basic.profilePic && dependent.basic.profilePic !== "N/A"
                                ? dependent.basic.profilePic.fileLink
                                : "https://upload.wikimedia.org/wikipedia/commons/7/7c/Profile_avatar_placeholder_large.png?20150327203541"
                        }
                        alt="Kid's image"
                        width="100%"
                        height={350}
                    />

                    {showAll && (
                        <ActionIcon
                            aria-label={`Delete ${fullName}`}
                            className={classes.trashIcon}
                            onClick={(e) => {
                                e.stopPropagation();
                                onRequestDelete(dependent.id);
                            }}
                            variant="transparent"
                        >
                            <FontAwesomeIcon icon={faTrashCan} size="lg" color="#FFFFFF"/>
                        </ActionIcon>
                    )}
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
                            {fullName}
                        </Text>
                        <Text size="xs" color="dimmed">
                            {age} years old
                        </Text>
                    </div>
                    <Badge variant="outline" classNames={{root: classes.badge}}>
                        {dependent.basic.relationship}
                    </Badge>
                </Group>

                {showAll && (
                    <Card.Section className={classes.section}>
                        <Group spacing={30}>
                            <Button
                                classNames={{root: classes.updateAccessButton}}
                                variant="outline"
                                onClick={(event) => {
                                    handleEditDependent(dependent, event);
                                }}
                            >
                                Update Info
                            </Button>

                            {/*share access dropdown*/}
                            <Menu
                                transition="pop-top-right"
                                position="bottom-start"
                                withinPortal
                            >
                                <Menu.Target>
                                    <Button
                                        classNames={{
                                            root: classes.manageAccessButton,
                                        }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                        }}
                                        rightIcon={<FontAwesomeIcon icon={faAngleDown}/>}
                                    >
                                        Manage Access
                                    </Button>
                                </Menu.Target>
                                <Menu.Dropdown>
                                    <Menu.Item
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onRequestManageAccess(dependent.id);
                                        }}
                                    >
                                        Existing Access
                                    </Menu.Item>
                                    <Menu.Item
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onRequestShare(dependent.id);
                                        }}
                                    >
                                        Grant New Access
                                    </Menu.Item>
                                </Menu.Dropdown>
                            </Menu>
                        </Group>
                    </Card.Section>
                )}
            </Card>
        </div>
    );
};

export default DependentCard;

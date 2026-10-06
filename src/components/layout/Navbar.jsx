import React, {useEffect, useRef, useState} from "react";
import {toast} from "react-toastify";
import {useMountedRef} from "../../hooks/useMountedRef";
import {
    Anchor,
    Avatar,
    Box,
    Burger,
    Button,
    createStyles,
    Divider,
    Drawer,
    Group,
    Header,
    Image,
    Menu,
    ScrollArea,
    Text,
    UnstyledButton,
} from "@mantine/core";
import {useDisclosure} from "@mantine/hooks";
import {paths} from "../../routes/paths";
import {Link, useLocation, useNavigate} from "react-router-dom";
import kidSyncLogo from "../../assets/images/KidSync.png";
import {ChevronDown, Logout, Settings} from "tabler-icons-react";

const useStyles = createStyles((theme) => ({
    logoText: {
        fontFamily: "'Comfortaa'",
        fontSize: "25px",
    },
    dropdownItem: {
        fontWeight: "600",
    },
    hiddenMobile: {
        [`@media (max-width: 800px)`]: {
            display: "none",
        },
    },

    hiddenDesktop: {
        [`@media (min-width: 800px)`]: {
            display: "none",
        },
    },

    mainLinkActive: {
        color: theme.colorScheme === "dark" ? theme.white : theme.black,
        borderBottomColor:
            theme.colors[theme.primaryColor][theme.colorScheme === "dark" ? 5 : 6],
    },

    signOutButton: {
        backgroundColor: "#f35151",
        "&:hover": {
            backgroundColor: "#f35151",
            opacity: 0.9,
        },
    },
    mainLink: {
        textTransform: "uppercase",
        fontSize: 13,
        color:
            theme.colorScheme === "dark"
                ? theme.colors.dark[1]
                : theme.colors.gray[6],
        padding: `7px ${theme.spacing.sm}px`,
        fontWeight: 700,
        borderBottom: "2px solid transparent",
        transition: "border-color 100ms ease, color 100ms ease",
        height: 60,
        display: "flex",
        alignItems: "center",

        "&:hover": {
            color: theme.colorScheme === "dark" ? theme.white : theme.black,
            textDecoration: "none",
        },
    },
}));

const mainLinksDesktop = [
    {label: "Home", link: paths.home},
    {label: "My Dependents", link: paths.dependents},
    {label: "My Clients", link: paths.clients},
];

const mainLinksMobile = [
    ...mainLinksDesktop,
    {label: "Profile Settings", link: paths.profileSettings},
];

const isActiveLink = (pathname, link) => pathname === link || pathname.startsWith(`${link}/`);

export const Navbar = ({profile, onSignOut}) => {
    const [drawerOpened, {toggle: toggleDrawer, close: closeDrawer}] =
        useDisclosure(false);
    const {classes, theme, cx} = useStyles();
    const {pathname} = useLocation();
    const navigate = useNavigate();
    const mounted = useMountedRef();
    const pendingSignOut = useRef(false);
    const [isSigningOut, setIsSigningOut] = useState(false);
    const feedbackContext = useRef(null);

    useEffect(() => {
        feedbackContext.current = {profileId: profile?.id, pathname};
    }, [profile?.id, pathname]);

    // Show the saved Kidsync profile, not the sign-in provider's name and photo.
    const profilePic = profile?.profilePic !== "N/A" ? profile?.profilePic : null;

    useEffect(() => {
        closeDrawer();
    }, [pathname, closeDrawer]);

    const signOutUser = async () => {
        if (pendingSignOut.current) {
            return;
        }

        pendingSignOut.current = true;
        setIsSigningOut(true);
        const context = feedbackContext.current;

        try {
            // ProtectedRoute redirects when the auth listener actually reports signed out.
            await onSignOut();
        } catch {
            if (mounted.current && feedbackContext.current === context) {
                toast.error("Couldn't sign out. Please try again.");
            }
        } finally {
            pendingSignOut.current = false;
            if (mounted.current) {
                setIsSigningOut(false);
            }
        }
    };
    const mainItemsDesktop = mainLinksDesktop.map((item) => (
        <Anchor
            component={Link}
            to={item.link}
            key={item.label}
            aria-current={isActiveLink(pathname, item.link) ? "page" : undefined}
            className={cx(classes.mainLink, {
                [classes.mainLinkActive]: isActiveLink(pathname, item.link),
            })}
        >
            {item.label}
        </Anchor>
    ));

    const mainItemsMobile = mainLinksMobile.map((item) => (
        <Anchor
            component={Link}
            to={item.link}
            key={item.label}
            aria-current={isActiveLink(pathname, item.link) ? "page" : undefined}
            className={cx(classes.mainLink, {
                [classes.mainLinkActive]: isActiveLink(pathname, item.link),
            })}
            onClick={closeDrawer}
            pl={20}
        >
            {item.label}
        </Anchor>
    ));

    return (
        <Box>
            <Header height={60} px="md">
                <Group position="apart" sx={{height: "100%"}}>
                    <Image src={kidSyncLogo} alt="Kidsync" height={45} width={200} fit="contain"/>
                    <Group
                        sx={{height: "100%"}}
                        spacing={30}
                        className={classes.hiddenMobile}
                    >
                        {mainItemsDesktop}
                    </Group>
                    <Group className={classes.hiddenMobile}>
                        <Menu
                            withArrow
                            width={250}
                            classNames={{
                                item: classes.dropdownItem,
                            }}
                        >
                            <Menu.Target>
                                <UnstyledButton>
                                    <Group>
                                        <Avatar src={profilePic} radius="xl"/>
                                        <div style={{flex: 1}}>
                                            <Text size="sm" weight={500}>
                                                {profile?.displayName}
                                            </Text>
                                            <Text color="dimmed" size="xs">
                                                {profile?.email}
                                            </Text>
                                        </div>
                                        <ChevronDown size={16}/>
                                    </Group>
                                </UnstyledButton>
                            </Menu.Target>
                            <Menu.Dropdown>
                                <Menu.Item
                                    icon={<Settings size={14}/>}
                                    onClick={() => {
                                        navigate(paths.profileSettings);
                                    }}
                                >
                                    Profile Settings
                                </Menu.Item>
                                <Menu.Item
                                    color="#f35151"
                                    icon={<Logout size={14}/>}
                                    onClick={signOutUser}
                                    disabled={isSigningOut}
                                >
                                    Sign Out
                                </Menu.Item>
                            </Menu.Dropdown>
                        </Menu>
                    </Group>
                    <Burger
                        opened={drawerOpened}
                        onClick={toggleDrawer}
                        aria-label={drawerOpened ? "Close navigation" : "Open navigation"}
                        className={classes.hiddenDesktop}
                    />
                </Group>
            </Header>
            <Drawer.Root
                opened={drawerOpened}
                onClose={closeDrawer}
                className={classes.hiddenDesktop}
                size="100%"
                padding="md"
                zIndex={1000000}
            >
                <Drawer.Overlay/>
                <Drawer.Content>
                    <Drawer.Header>
                        <Drawer.Title>
                            <UnstyledButton>
                                <Group>
                                    <Avatar src={profilePic} radius="xl"/>
                                    <div style={{flex: 1}}>
                                        <Text size="sm" weight={500}>
                                            {profile?.displayName}
                                        </Text>
                                        <Text color="dimmed" size="xs">
                                            {profile?.email}
                                        </Text>
                                    </div>
                                </Group>
                            </UnstyledButton>
                        </Drawer.Title>

                        <Drawer.CloseButton aria-label="Close navigation"/>
                    </Drawer.Header>
                    <Drawer.Body>
                        <ScrollArea sx={{height: "calc(100vh - 60px)"}} mx="-md">
                            <Divider
                                my="sm"
                                color={theme.colorScheme === "dark" ? "dark.5" : "gray.1"}
                            />
                            {mainItemsMobile}

                            <Divider
                                my="sm"
                                color={theme.colorScheme === "dark" ? "dark.5" : "gray.1"}
                            />

                            <Group position="center" grow pb="xl" px="md">
                                <Button onClick={signOutUser} className={classes.signOutButton}
                                    loading={isSigningOut} disabled={isSigningOut}>
                                    Sign out
                                </Button>
                            </Group>
                        </ScrollArea>
                    </Drawer.Body>
                </Drawer.Content>
            </Drawer.Root>
        </Box>
    );
};

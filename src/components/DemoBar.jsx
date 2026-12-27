import React, {useState} from "react";
import {Button, Group, Text} from "@mantine/core";
import {useNavigate} from "react-router-dom";
import {toast} from "react-toastify";
import {endDemo, getDemoRole, switchDemoRole} from "../helpers/demo";
import {DEMO_PAGES} from "../helpers/demoFamily";
import {splitDisplayName} from "../helpers/profileName";
import {useSession} from "../hooks/useSession";

// Shown only while someone explores the sample family.
const DemoBar = () => {
    const {profile} = useSession();
    const navigate = useNavigate();
    const [isBusy, setIsBusy] = useState(false);
    const role = getDemoRole(profile.email);

    if (!role) {
        return null;
    }

    const {firstName} = splitDisplayName(profile.displayName);
    const otherRole = role === "parent" ? "caretaker" : "parent";

    const switchRole = async () => {
        setIsBusy(true);
        const hasSwitched = await switchDemoRole(otherRole);
        setIsBusy(false);

        if (!hasSwitched) {
            toast.error("Couldn't switch. Please try again.");
            return;
        }

        navigate(DEMO_PAGES[otherRole]);
    };

    const exit = async () => {
        setIsBusy(true);

        try {
            await endDemo();
        } catch {
            toast.error("Couldn't exit. Please try again.");
        }

        setIsBusy(false);
    };

    return (
        <Group position="center" spacing="md" px="md" py={8} bg="brand.9">
            <Text fz="sm" c="white">{`You're exploring as ${firstName}, a ${role}.`}</Text>
            <Group spacing="xs">
                <Button size="xs" variant="white" loading={isBusy} onClick={switchRole}>
                    Switch to {otherRole}
                </Button>
                <Button size="xs" variant="subtle" disabled={isBusy} onClick={exit}
                    sx={(theme) => ({
                        color: "white",
                        "&:not([data-disabled])": theme.fn.hover({backgroundColor: "rgba(255, 255, 255, 0.15)"}),
                    })}>
                    Exit
                </Button>
            </Group>
        </Group>
    );
};

export default DemoBar;

import React from "react";
import {Avatar, Button, Group, Text} from "@mantine/core";
import {DEMO_PEOPLE} from "../../helpers/demoFamily";
import styles from "../../styles/Auth.module.css";

const BUTTONS = [
    {role: "parent", label: "Explore as a parent"},
    {role: "caretaker", label: "Explore as a caretaker"},
];

const ExploreNote = ({startingRole, hasFailed}) => {
    if (hasFailed) {
        return <Text role="alert" fz="sm" color="red.8">We couldn't open the sample family. Please try again.</Text>;
    }

    if (startingRole) {
        return <Text role="status" fz="sm" color="dimmed">Setting up your sample family...</Text>;
    }

    return <Text fz="sm" color="dimmed">Opens a sample family. No account needed.</Text>;
};

const ExploreButtons = ({explore, startingRole, hasFailed, disabled}) => (
    <div className={styles.explore}>
        <Group spacing="sm" mb="sm">
            {BUTTONS.map(({role, label}) => (
                <Button
                    key={role}
                    classNames={{root: styles.exploreButton, inner: styles.exploreButtonContent}}
                    variant="light"
                    radius="xl"
                    leftIcon={<Avatar src={DEMO_PEOPLE[role].profilePic} alt="" size={40} radius="xl"/>}
                    loading={startingRole === role}
                    disabled={disabled || Boolean(startingRole)}
                    onClick={() => explore(role)}
                >
                    {label}
                </Button>
            ))}
        </Group>
        <ExploreNote startingRole={startingRole} hasFailed={hasFailed}/>
    </div>
);

export default ExploreButtons;

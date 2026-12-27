import React, {useState} from "react";
import {Button, Group, Modal, Progress, Text} from "@mantine/core";
import styles from "./steps/DependentForm.module.css";

const REMINDER_STEP = 5;

const contentClassFor = (step) => {
    if (step < REMINDER_STEP) {
        return styles.normalContent;
    }

    return step === REMINDER_STEP ? styles.reminderContent : styles.reviewContent;
};

const WizardShell = ({step, lastStep, children, onReturn}) => {
    const [isOpenModal, setIsOpenModal] = useState(false);

    const handleModalConfirm = () => {
        setIsOpenModal(false);
        onReturn();
    };

    return (
        <div className={styles.formWrapper}>
            <Modal title="Leave without saving?" opened={isOpenModal} centered
                onClose={() => setIsOpenModal(false)}>
                <Text>Your changes will be lost.</Text>
                <Group position="right" spacing="sm" mt="lg">
                    <Button variant="outline" onClick={() => setIsOpenModal(false)}>Keep editing</Button>
                    <Button onClick={handleModalConfirm}>Leave</Button>
                </Group>
            </Modal>

            <Group position="apart" mb="xs">
                <Text fz="sm" fw={600} c="dimmed">{`Step ${step + 1} of ${lastStep + 1}`}</Text>
                <Button variant="subtle" compact onClick={() => setIsOpenModal(true)}>Cancel</Button>
            </Group>
            <Progress
                value={((step + 1) / (lastStep + 1)) * 100}
                aria-label="Progress"
                size="lg"
                radius="xl"
                striped
                classNames={{root: styles.progressBar}}
            />
            <div className={contentClassFor(step)}>{children}</div>
        </div>
    );
};

export default WizardShell;

import React, {useState} from "react";
import {Button, Container, Divider, Modal, Progress, Text} from "@mantine/core";
import styles from "./steps/DependentForm.module.css";

const REMINDER_STEP = 5;

const contentClassFor = (step) => {
    if (step < REMINDER_STEP) {
        return styles.normalContent;
    }

    return step === REMINDER_STEP ? styles.reminderContent : styles.reviewContent;
};

// Page frame shared by create and edit: Return confirmation, progress bar and step content.
const WizardShell = ({step, lastStep, children, onReturn}) => {
    const [isOpenModal, setIsOpenModal] = useState(false);

    const handleModalConfirm = () => {
        setIsOpenModal(false);
        onReturn();
    };

    return (
        <Container
            fluid
            sx={{
                backgroundColor: "#E7E5F4",
                height: "100%",
                minHeight: "calc(100vh - 0px)",
            }}
        >
            <Modal
                title="You are about to leave this page"
                opened={isOpenModal}
                onClose={() => setIsOpenModal(false)}
                classNames={{title: styles.modalTitle}}
            >
                <Text>
                    Do you really want to go back? You might lose information that are not
                    saved.
                </Text>

                <Divider my="sm"/>
                <div className={styles.modalButtonContainer}>
                    <Button
                        variant="outline"
                        onClick={() => setIsOpenModal(false)}
                        classNames={{root: styles.cancelButton}}
                    >
                        Cancel
                    </Button>
                    <Button onClick={handleModalConfirm} classNames={{root: styles.confirmButton}}>
                        Confirm
                    </Button>
                </div>
            </Modal>

            <div className={styles.formWrapper}>
                <div>
                    <Button
                        onClick={() => setIsOpenModal(true)}
                        classNames={{root: styles.returnButton}}
                        mt={10}
                    >
                        Return
                    </Button>
                </div>

                <div className={styles.progressBarContainer} title="Progress">
                    <Progress
                        value={(step / lastStep) * 100}
                        label={`${step}/${lastStep}`}
                        size="xl"
                        radius="xl"
                        striped
                        color="#6147FF"
                        classNames={{root: styles.progressBar}}
                    />
                </div>
                <div className={contentClassFor(step)}>{children}</div>
            </div>
        </Container>
    );
};

export default WizardShell;

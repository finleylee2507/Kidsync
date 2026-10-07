import React from "react";
import {Button, Divider, Modal, Text} from "@mantine/core";
import styles from "./DeleteDependentDialog.module.css";

const DeleteDependentDialog = ({dependent, opened, isDeleting, onClose, onConfirm}) => (
    <Modal
        title={`You are about to delete ${dependent.basic.firstName} ${dependent.basic.lastName}`}
        opened={opened}
        onClose={onClose}
        closeOnEscape={!isDeleting}
        closeOnClickOutside={!isDeleting}
        withCloseButton={!isDeleting}
        classNames={{title: styles.modalTitle}}
        size="lg"
    >
        <Text>
            Do you really want to delete this dependent? Doing so will delete
            the dependent for his/her caretakers as well.
        </Text>
        <Divider my="sm"/>
        <div className={styles.modalButtonContainer}>
            <Button variant="outline" disabled={isDeleting} onClick={onClose}
                classNames={{root: styles.cancelButton}}>Cancel</Button>
            <Button loading={isDeleting} disabled={isDeleting} onClick={onConfirm}
                classNames={{root: styles.confirmButton}}>Confirm</Button>
        </div>
    </Modal>
);

export default DeleteDependentDialog;

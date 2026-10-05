import React from "react";
import {Button, Divider, Modal, Text} from "@mantine/core";
import styles from "./DeleteDependentDialog.module.css";

const DeleteDependentDialog = ({name, opened, pending, onCancel, onConfirm}) => (
    <Modal title={`You are about to delete ${name}`} opened={opened} onClose={onCancel}
        closeOnEscape={!pending} closeOnClickOutside={!pending} withCloseButton={!pending}
        classNames={{title: styles.modalTitle}} size="lg">
        <Text>Do you really want to delete this dependent? Doing so will delete
            the dependent for his/her caretakers as well.</Text>
        <Divider my="sm"/>
        <div className={styles.modalButtonContainer}>
            <Button variant="outline" disabled={pending} onClick={onCancel}
                classNames={{root: styles.cancelButton}}>Cancel</Button>
            <Button disabled={pending} onClick={onConfirm}
                classNames={{root: styles.confirmButton}}>Confirm</Button>
        </div>
    </Modal>
);

export default DeleteDependentDialog;

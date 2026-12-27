import React from "react";
import {Button, Group, Modal, Text} from "@mantine/core";

const DeleteDependentDialog = ({dependent, opened, isDeleting, onClose, onConfirm}) => (
    <Modal
        title={`Delete ${dependent.basic.firstName} ${dependent.basic.lastName}'s profile?`}
        opened={opened}
        centered
        onClose={onClose}
        closeOnEscape={!isDeleting}
        closeOnClickOutside={!isDeleting}
        withCloseButton={!isDeleting}
    >
        <Text>This also removes it for everyone you've shared it with. This can't be undone.</Text>
        <Group position="right" spacing="sm" mt="lg">
            <Button variant="outline" disabled={isDeleting} onClick={onClose}>Cancel</Button>
            <Button color="red.8" loading={isDeleting} disabled={isDeleting} onClick={onConfirm}>Delete</Button>
        </Group>
    </Modal>
);

export default DeleteDependentDialog;

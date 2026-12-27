import React, {useState} from "react";
import {Button, Checkbox, Divider, Grid, Group, Modal, SimpleGrid, Text} from "@mantine/core";
import {useForm} from "@mantine/form";
import {useDbData} from "../../../hooks/useDbData";
import {useManageAccess} from "../hooks/useManageAccess";
import {formatRelationship, toPermissionList} from "../model/access";

const AccessRow = ({caretakerId, link, dependent, onRevoked}) => {
    const [savedName] = useDbData(`/users/${caretakerId}/displayName`);
    const displayName = savedName || "this person";
    const [confirming, setConfirming] = useState(false);
    const {updatePermissions, revokeAccess, isUpdating, isTerminating} = useManageAccess({dependent, caretakerId, link});
    const busy = isUpdating || isTerminating;
    const form = useForm({
        initialValues: {permissions: toPermissionList(link.permissions)},
    });

    const terminate = async () => {
        const succeeded = await revokeAccess();

        if (succeeded) {
            setConfirming(false);
            onRevoked();
        }
    };

    return (
        <div>
            <form onSubmit={form.onSubmit(({permissions}) => updatePermissions(permissions))}>
                <Divider my="md"/>
                <Grid>
                    <Grid.Col xs={4}>
                        <Text fw={600}>{displayName}</Text>
                        <Text fz="sm" c="dimmed">{formatRelationship(link.relationship)}</Text>
                    </Grid.Col>
                    <Grid.Col xs={8}>
                        <Checkbox.Group label="What they can see" {...form.getInputProps("permissions")}>
                            <SimpleGrid cols={3} breakpoints={[{maxWidth: "xs", cols: 2}]}>
                                <Checkbox value="basic" label="Basic"/>
                                <Checkbox value="reminders" label="Reminders"/>
                                <Checkbox value="generalCare" label="General Care"/>
                                <Checkbox value="emergency" label="Emergency" disabled/>
                                <Checkbox value="education" label="Education"/>
                                <Checkbox value="documents" label="Documents"/>
                            </SimpleGrid>
                        </Checkbox.Group>
                    </Grid.Col>
                </Grid>
                <Group position="right" spacing="sm" mt="md">
                    <Button color="red.8" variant="subtle" disabled={busy} onClick={() => setConfirming(true)}>
                        Remove Access
                    </Button>
                    <Button type="submit" disabled={busy} loading={isUpdating}>Update Access</Button>
                </Group>
            </form>
            <Modal title={`Remove ${displayName}'s access?`} opened={confirming} centered
                closeOnEscape={!isTerminating} closeOnClickOutside={!isTerminating} withCloseButton={!isTerminating}
                onClose={() => setConfirming(false)}>
                <Text>
                    They will no longer see {dependent.basic.firstName}'s profile. You can share it again later.
                </Text>
                <Group position="right" spacing="sm" mt="lg">
                    <Button variant="outline" disabled={isTerminating} onClick={() => setConfirming(false)}>
                        Cancel
                    </Button>
                    <Button color="red.8" onClick={terminate} loading={isTerminating} disabled={isTerminating}>
                        Remove
                    </Button>
                </Group>
            </Modal>
        </div>
    );
};

export default AccessRow;

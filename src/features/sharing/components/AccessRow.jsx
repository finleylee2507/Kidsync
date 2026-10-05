import React, {useState} from "react";
import {Button, Checkbox, Divider, Flex, Grid, Modal, SimpleGrid, Text} from "@mantine/core";
import {useForm} from "@mantine/form";
import {useMediaQuery} from "@mantine/hooks";
import useManageAccess from "../hooks/useManageAccess";
import {normalizePermissions} from "../model/permissions";
import {useMountedRef} from "../../../hooks/useMountedRef";
import styles from "./AccessRow.module.css";

const AccessRow = ({allUsers, caretaker, dependent, handleModalState}) => {
    const [confirming, setConfirming] = useState(false);
    const mounted = useMountedRef();
    const medium = useMediaQuery("(max-width:1200px)");
    const small = useMediaQuery("(max-width:750px)");
    const extraSmall = useMediaQuery("(max-width:600px)");
    const {updatePermissions, revokeAccess, isUpdating, isTerminating} = useManageAccess({dependent, caretaker, allUsers});
    const busy = isUpdating || isTerminating;
    const form = useForm({
        initialValues: {permissions: normalizePermissions(caretaker.permissions)},
        validate: {permissions: (value) => value.length === 0 ? "Please select at least one permission" : null},
    });
    const terminate = async () => {
        const succeeded = await revokeAccess();
        if (succeeded && mounted.current) {
            setConfirming(false);
            handleModalState(false);
        }
    };

    const closeConfirmation = () => {
        if (!isTerminating) {
            setConfirming(false);
        }
    };

    return (
        <div>
            <form onSubmit={form.onSubmit(({permissions}) => updatePermissions(permissions))}>
                <Divider my="sm"/>
                <Grid columns={30} gutter={small ? "xs" : "md"}>
                    <Grid.Col span={extraSmall ? 5 : 4}>
                        <Text size={small ? "xs" : "md"}>{allUsers[caretaker.id].displayName}</Text>
                    </Grid.Col>
                    <Grid.Col span={extraSmall ? 6 : 4}>
                        <Text size={small ? "xs" : "md"}>{caretaker.relationship}</Text>
                    </Grid.Col>
                    <Grid.Col span={10}>
                        <Text>
                            <Checkbox.Group size={small ? "xs" : "sm"} {...form.getInputProps("permissions")}>
                                <SimpleGrid cols={small ? 1 : 2}>
                                    <Checkbox value="basic" label="Basic" color="indigo"/>
                                    <Checkbox value="reminders" label="Reminders" color="indigo"/>
                                    <Checkbox value="generalCare" label="General Care" color="indigo"/>
                                    <Checkbox value="education" label="Education" color="indigo"/>
                                    <Checkbox value="documents" label="Documents" color="indigo"/>
                                    <Checkbox value="emergency" label="Emergency" checked disabled/>
                                </SimpleGrid>
                            </Checkbox.Group>
                        </Text>
                    </Grid.Col>
                    <Grid.Col span={extraSmall ? 9 : 12}>
                        <Flex direction={small ? "column" : "row"} gap={small ? "10px" : "2rem"}>
                            <Button type="submit" variant="outline" size={medium ? "xs" : "sm"}
                                disabled={busy} loading={isUpdating} classNames={{root: styles.updateAccessButton}}>
                                {extraSmall ? "Update" : "Update Access"}
                            </Button>
                            <Button color="red" size={medium ? "xs" : "sm"} disabled={busy}
                                onClick={() => setConfirming(true)}>{extraSmall ? "Terminate" : "Terminate Access"}</Button>
                        </Flex>
                    </Grid.Col>
                </Grid>
            </form>
            <Modal title="You are about to terminate this access" opened={confirming}
                closeOnEscape={!isTerminating} closeOnClickOutside={!isTerminating} withCloseButton={!isTerminating}
                onClose={closeConfirmation}
                classNames={{title: styles.modalTitle}} size="lg" centered>
                <Text>Are you sure you want to terminate this access? This action cannot be undone.</Text>
                <Divider my="sm"/>
                <div className={styles.modalButtonContainer}>
                    <Button variant="outline" disabled={isTerminating} onClick={() => setConfirming(false)}
                        classNames={{root: styles.cancelButton}}>Cancel</Button>
                    <Button onClick={terminate} loading={isTerminating} disabled={isTerminating}
                        classNames={{root: styles.confirmButton}}>Confirm</Button>
                </div>
            </Modal>
        </div>
    );
};

export default AccessRow;

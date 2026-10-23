import React, {useState} from "react";
import {Button, Checkbox, Divider, Flex, Grid, Modal, SimpleGrid, Text} from "@mantine/core";
import {useForm} from "@mantine/form";
import {useMediaQuery} from "@mantine/hooks";
import {useSession} from "../../../hooks/useSession";
import {useManageAccess} from "../hooks/useManageAccess";
import styles from "./AccessRow.module.css";

const AccessRow = ({caretaker, dependent, onRevoked}) => {
    const {allUsers} = useSession();
    const [confirming, setConfirming] = useState(false);
    const isMobileMedium = useMediaQuery("(max-width:1200px)");
    const isMobileSmall = useMediaQuery("(max-width:750px)");
    const isMobileExtraSmall = useMediaQuery("(max-width:600px)");
    const {updatePermissions, revokeAccess, isUpdating, isTerminating} = useManageAccess({dependent, caretaker});
    const busy = isUpdating || isTerminating;
    const form = useForm({
        initialValues: {permissions: caretaker.permissions},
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
                <Divider my="sm"/>
                <Grid columns={30} gutter={isMobileSmall ? "xs" : "md"}>
                    <Grid.Col span={isMobileExtraSmall ? 5 : 4}>
                        <Text size={isMobileSmall ? "xs" : "md"}>{allUsers[caretaker.id].displayName}</Text>
                    </Grid.Col>
                    <Grid.Col span={isMobileExtraSmall ? 6 : 4}>
                        <Text size={isMobileSmall ? "xs" : "md"}>{caretaker.relationship}</Text>
                    </Grid.Col>
                    <Grid.Col span={10}>
                        <Checkbox.Group size={isMobileSmall ? "xs" : "sm"} {...form.getInputProps("permissions")}>
                            <SimpleGrid cols={isMobileSmall ? 1 : 2}>
                                <Checkbox value="basic" label="Basic" color="indigo"/>
                                <Checkbox value="reminders" label="Reminders" color="indigo"/>
                                <Checkbox value="generalCare" label="General Care" color="indigo"/>
                                <Checkbox value="education" label="Education" color="indigo"/>
                                <Checkbox value="documents" label="Documents" color="indigo"/>
                                <Checkbox value="emergency" label="Emergency" disabled/>
                            </SimpleGrid>
                        </Checkbox.Group>
                    </Grid.Col>
                    <Grid.Col span={isMobileExtraSmall ? 9 : 12}>
                        <Flex direction={isMobileSmall ? "column" : "row"} gap={isMobileSmall ? "10px" : "2rem"}>
                            <Button type="submit" variant="outline" size={isMobileMedium ? "xs" : "sm"}
                                disabled={busy} loading={isUpdating} classNames={{root: styles.updateAccessButton}}>
                                {isMobileExtraSmall ? "Update" : "Update Access"}
                            </Button>
                            <Button color="red" size={isMobileMedium ? "xs" : "sm"} disabled={busy}
                                onClick={() => setConfirming(true)}>{isMobileExtraSmall ? "Terminate" : "Terminate Access"}</Button>
                        </Flex>
                    </Grid.Col>
                </Grid>
            </form>
            <Modal title="You are about to terminate this access" opened={confirming}
                closeOnEscape={!isTerminating} closeOnClickOutside={!isTerminating} withCloseButton={!isTerminating}
                onClose={() => setConfirming(false)}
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

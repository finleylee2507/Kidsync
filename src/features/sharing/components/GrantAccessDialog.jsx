import React from "react";
import {Button, Checkbox, Grid, Group, Modal, Radio, Space, Text, TextInput} from "@mantine/core";
import {useForm} from "@mantine/form";
import {useMediaQuery} from "@mantine/hooks";
import useGrantAccess from "../hooks/useGrantAccess";
import {useMountedRef} from "../../../hooks/useMountedRef";
import styles from "./GrantAccessDialog.module.css";

const GrantAccessDialog = ({user, allUsers, allDependents, emailToIDMapping,
    isOpen, handleModalState, dependentName, dependentID}) => {
    const isMobile = useMediaQuery("(max-width:850px)");
    const mounted = useMountedRef();
    const {grant, isSubmitting} = useGrantAccess({user, allUsers, allDependents,
        emailToIDMapping, dependentId: dependentID});
    const form = useForm({initialValues: {
        email: "", accessGranted: ["emergency"], relationship: "", otherRelationship: "",
    }});
    const close = () => {
        if (!isSubmitting) {
            form.reset();
            handleModalState(false);
        }
    };
    const submit = async (values) => {
        const result = await grant(values);
        if (!result || !mounted.current) {
            return;
        }
        form.setErrors(result.fieldErrors);
        if (result.success) {
            form.reset();
            handleModalState(false);
        }
    };

    return (
        <Modal opened={isOpen} onClose={close} closeOnEscape={!isSubmitting}
            withCloseButton={!isSubmitting} closeOnClickOutside={false} fullScreen={isMobile}
            title={`Share ${dependentName}'s Profile With`} size="xl">
            <form onSubmit={form.onSubmit(submit)}>
                <Grid gutter="xl" justify="center">
                    <Grid.Col span={6}>
                        <TextInput placeholder="Caretaker email" label="Email" withAsterisk mt="1rem"
                            {...form.getInputProps("email")}/>
                    </Grid.Col>
                    <Grid.Col span={6}>
                        <Radio.Group name="relationship" label="Relationship" withAsterisk
                            {...form.getInputProps("relationship")}
                            onClick={() => form.setFieldValue("otherRelationship", "")}>
                            <Group>
                                <Radio value="coparent" label="Co-Parent" color="indigo"/>
                                <Radio value="doctor" label="Doctor" color="indigo"/>
                                <Radio value="babysitter" label="Babysitter" color="indigo"/>
                                <Radio value="schoolstaff" label="School Staff" color="indigo"/>
                                <Radio value="other" label="Other" color="indigo"/>
                            </Group>
                        </Radio.Group>
                        {form.values.relationship === "other" && <TextInput placeholder="Other"
                            label="Please specify" withAsterisk {...form.getInputProps("otherRelationship")}/>}
                        <Checkbox.Group label="Access Granted" withAsterisk mt="2rem"
                            {...form.getInputProps("accessGranted")}>
                            <Group>
                                <Checkbox value="basic" label="Basic" color="indigo"/>
                                <Checkbox value="reminders" label="Reminders" color="indigo"/>
                                <Checkbox value="generalCare" label="General Care" color="indigo"/>
                                <Checkbox value="emergency" label="Emergency" checked disabled/>
                                <Checkbox value="education" label="Education" color="indigo"/>
                                <Checkbox value="documents" label="Documents" color="indigo"/>
                            </Group>
                        </Checkbox.Group>
                        <Space h="xs"/>
                        <Text fz="xs" c="#6147FF">Emergency information will be available to caretakers on demand.</Text>
                    </Grid.Col>
                    <Grid.Col span={10}>
                        <Button type="submit" fullWidth loading={isSubmitting} disabled={isSubmitting}
                            classNames={{root: styles.grantAccessButton}}>Grant Access</Button>
                    </Grid.Col>
                </Grid>
            </form>
        </Modal>
    );
};

export default GrantAccessDialog;

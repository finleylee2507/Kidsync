import React from "react";
import {Button, Checkbox, Group, Modal, Radio, SimpleGrid, Stack, Text, TextInput} from "@mantine/core";
import {useForm} from "@mantine/form";
import {useMediaQuery} from "@mantine/hooks";
import {useGrantAccess} from "./useGrantAccess";
import {useSession} from "../../hooks/useSession";
import {RELATIONSHIPS} from "../../helpers/access";
import {getDemoCaretakerEmail, getDemoRole} from "../../helpers/demo";

const GrantAccessDialog = ({dependent, opened, onClose}) => {
    const isMobile = useMediaQuery("(max-width:850px)");
    const {grant, isSubmitting} = useGrantAccess({dependent});
    const {profile} = useSession();
    // Visitors can't know the sample caretaker's email, so fill it in for them.
    const suggestedEmail = getDemoRole(profile.email) ? getDemoCaretakerEmail() : "";
    const form = useForm({
        initialValues: {email: suggestedEmail, accessGranted: ["emergency"], relationship: "", otherRelationship: ""},
    });

    const close = () => {
        form.reset();
        onClose();
    };

    const submit = async (values) => {
        const result = await grant(values);
        form.setErrors(result.fieldErrors);

        if (result.success) {
            close();
        }
    };

    return (
        <Modal
            opened={opened}
            centered
            onClose={close}
            closeOnEscape={!isSubmitting}
            withCloseButton={!isSubmitting}
            closeOnClickOutside={false}
            fullScreen={isMobile}
            title={`Share ${dependent.basic.firstName}'s profile`}
            size="lg"
        >
            <form onSubmit={form.onSubmit(submit)}>
                <Stack spacing={24}>
                    <TextInput placeholder="Caretaker email" label="Email" withAsterisk
                        {...form.getInputProps("email")}/>
                    <Radio.Group name="relationship" label="Relationship" withAsterisk
                        {...form.getInputProps("relationship")}
                        onClick={() => form.setFieldValue("otherRelationship", "")}>
                        <Group>
                            {RELATIONSHIPS.map(({value, label}) => <Radio key={value} value={value} label={label}/>)}
                            <Radio value="other" label="Other"/>
                        </Group>
                    </Radio.Group>
                    {form.values.relationship === "other" && <TextInput placeholder="Other"
                        label="Please specify" withAsterisk {...form.getInputProps("otherRelationship")}/>}
                    <Checkbox.Group label="What they can see" withAsterisk
                        {...form.getInputProps("accessGranted")}>
                        <SimpleGrid cols={3} breakpoints={[{maxWidth: "xs", cols: 2}]}>
                            <Checkbox value="basic" label="Basic"/>
                            <Checkbox value="reminders" label="Reminders"/>
                            <Checkbox value="generalCare" label="General Care"/>
                            <Checkbox value="emergency" label="Emergency" disabled/>
                            <Checkbox value="education" label="Education"/>
                            <Checkbox value="documents" label="Documents"/>
                        </SimpleGrid>
                        <Text fz="xs" c="dimmed" mt="sm">Emergency information is always shared.</Text>
                    </Checkbox.Group>
                    <Button type="submit" fullWidth loading={isSubmitting} disabled={isSubmitting}>
                        Grant Access
                    </Button>
                </Stack>
            </form>
        </Modal>
    );
};

export default GrantAccessDialog;

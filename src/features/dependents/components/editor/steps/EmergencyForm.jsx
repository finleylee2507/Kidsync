import React, {useEffect, useId} from "react";
import {Button, Group, Input, Text, TextInput} from "@mantine/core";
import {useForm} from "@mantine/form";
import InputMask from "react-input-mask";
import styles from "./DependentForm.module.css";

const EmergencyForm = ({formData, nextStep, prevStep, setFormData}) => {
    const phoneInputId = useId();
    const form = useForm({
        initialValues: {
            emergencyContactName: "",
            emergencyContactPhone: "",
            emergencyContactRelationship: "",
        },
        validate: {
            emergencyContactPhone: (value) => {
                if (value && !/^\+1 \(\d{3}\) \d{3}-\d{4}$/.test(value)) {
                    return "Invalid phone number";
                } else if (!value) {
                    return "Please enter a phone number";
                } else {
                    return null;
                }
            },
        },
    });

    useEffect(() => {
        form.setValues(formData);
    }, [formData]);

    // Keep unsaved edits from this step when going back.
    const handleBack = () => {
        setFormData(form.values);
        prevStep();
    };

    return (
        <div>
            <Text fz="xl" fw="700" mb="2rem" mt="2rem">
                Enter Emergency Information:
            </Text>
            <form
                onSubmit={form.onSubmit((values, event) => {
                    setFormData(values);
                    nextStep();
                })}
            >
                <TextInput
                    withAsterisk
                    label="Emergency Contact Name"
                    {...form.getInputProps("emergencyContactName")}
                    size="lg"
                    required
                    radius="md"
                />

                <Input.Wrapper
                    id={phoneInputId}
                    label="Emergency Contact Phone"
                    size="lg"
                    required
                    error={form.errors.emergencyContactPhone}
                >
                    <Input
                        id={phoneInputId}
                        component={InputMask}
                        mask="+1 (999) 999-9999"
                        size="lg"
                        {...form.getInputProps("emergencyContactPhone")}
                        radius="md"
                    />
                </Input.Wrapper>

                <TextInput
                    withAsterisk
                    label="Emergency Contact Relationship"
                    {...form.getInputProps("emergencyContactRelationship")}
                    size="lg"
                    radius="md"
                    required
                />

                <Group position="right" mt="md" pb="md">
                    <Button
                        name="prevButton"
                        onClick={handleBack}
                        classNames={{root: styles.backButton}}
                    >
                        Back
                    </Button>
                    <Button
                        type="submit"
                        name="nextButton"
                        classNames={{root: styles.nextButton}}
                    >
                        Next
                    </Button>
                </Group>
            </form>
        </div>
    );
};

export default EmergencyForm;

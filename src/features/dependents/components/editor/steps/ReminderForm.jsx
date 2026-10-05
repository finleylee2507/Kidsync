import React, {useEffect, useState} from "react";
import {Button, Grid, Group, Text} from "@mantine/core";
import {useForm} from "@mantine/form";
import {useMediaQuery} from "@mantine/hooks";
import {faCirclePlus} from "@fortawesome/free-solid-svg-icons";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import ReminderRow from "./reminders/ReminderRow";
import {createEmptyReminder, rowsNeedingSchedule, validateReminders} from "./reminders/reminderRules";
import styles from "./DependentForm.module.css";

// Reminder step: owns the form, validation, adding/removing rows and Next/Back.
// Row and schedule UI live in ./reminders.
const ReminderForm = ({formData, nextStep, prevStep, setFormData}) => {
    const isMobile = useMediaQuery("(max-width:1000px)");

    // Which rows have their schedule editor open (by row index).
    const [openSchedules, setOpenSchedules] = useState([]);

    const form = useForm({
        initialValues: {
            reminders: [],
        },
        validate: {},
    });

    useEffect(() => {
        form.setValues(formData);
    }, [formData]);

    const setScheduleOpen = (index, isOpen) => {
        setOpenSchedules((current) => {
            const next = [...current];
            next[index] = isOpen;
            return next;
        });
    };

    const handleAddItem = () => {
        form.insertListItem("reminders", createEmptyReminder());
        setOpenSchedules((current) => [...current, false]);
    };

    const handleRemoveItem = (index) => {
        form.removeListItem("reminders", index);
        setOpenSchedules((current) => [...current.slice(0, index), ...current.slice(index + 1)]);
    };

    // Show every row error and open the schedule editors that hold schedule errors.
    const showErrors = (errors) => {
        for (const [path, error] of Object.entries(errors)) {
            form.setFieldError(path, error.message);
        }

        rowsNeedingSchedule(errors).forEach((index) => {
            setScheduleOpen(index, true);
        });
    };

    const handleSubmit = form.onSubmit((values) => {
        const errors = validateReminders(values.reminders);

        if (Object.keys(errors).length > 0) {
            showErrors(errors);
            return;
        }

        setFormData(values);
        nextStep();
    });

    // Keep unsaved edits from this step when going back.
    const handleBack = () => {
        setFormData(form.values);
        prevStep();
    };

    return (
        <div>
            <Text fz="xl" fw="700" mb="2rem" mt="2rem">
                Add Reminders for Caretakers:
            </Text>
            <form onSubmit={handleSubmit}>
                <Grid columns={30}>
                    <Grid.Col span={isMobile ? 10 : 6}>
                        <Text fw="500">Time</Text>
                    </Grid.Col>
                    <Grid.Col span={isMobile ? 10 : 24}>
                        <Text fw="500">Action</Text>
                    </Grid.Col>
                </Grid>

                {form.values.reminders.map((item, index) => (
                    <ReminderRow
                        key={index}
                        form={form}
                        index={index}
                        isScheduleOpen={openSchedules[index]}
                        onScheduleOpenChange={setScheduleOpen}
                        onRemove={handleRemoveItem}
                        isMobile={isMobile}
                    />
                ))}

                <Grid>
                    <Grid.Col span={12}>
                        <Button
                            onClick={handleAddItem}
                            variant="outline"
                            fullWidth
                            leftIcon={<FontAwesomeIcon icon={faCirclePlus} size="lg" width="2rem"/>}
                            classNames={{root: styles.addMoreActionsButton}}
                        >
                            Add More Actions
                        </Button>
                    </Grid.Col>
                </Grid>

                <Group position="right" mt="md" mb="20px">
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

export default ReminderForm;

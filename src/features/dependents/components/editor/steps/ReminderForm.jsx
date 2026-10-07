import React, {useState} from "react";
import {Button, Grid, Group, Text} from "@mantine/core";
import {useForm} from "@mantine/form";
import {useMediaQuery} from "@mantine/hooks";
import {faCirclePlus} from "@fortawesome/free-solid-svg-icons";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import ReminderRow from "./reminders/ReminderRow";
import {createEmptyReminder, validateReminders} from "./reminders/reminderRules";
import styles from "./DependentForm.module.css";

const ReminderForm = ({formData, nextStep, prevStep, setFormData}) => {
    const isMobile = useMediaQuery("(max-width:1000px)");
    const [openScheduleRow, setOpenScheduleRow] = useState(null);
    const form = useForm({
        initialValues: formData,
        validate: (values) => validateReminders(values.reminders),
    });

    const handleAddItem = () => {
        form.insertListItem("reminders", createEmptyReminder());
    };

    const handleRemoveItem = (index) => {
        form.removeListItem("reminders", index);
        setOpenScheduleRow(null);
    };

    // Schedule errors are inside the popover, so open it for the first row that has one.
    const showScheduleError = (errors) => {
        const schedulePath = Object.keys(errors).find((path) => path.includes(".schedule."));

        if (schedulePath) {
            setOpenScheduleRow(Number(schedulePath.split(".")[1]));
        }
    };

    const handleSubmit = form.onSubmit((values) => {
        setFormData(values);
        nextStep();
    }, showScheduleError);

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
                        isScheduleOpen={openScheduleRow === index}
                        onScheduleOpen={() => setOpenScheduleRow(index)}
                        onScheduleClose={() => setOpenScheduleRow(null)}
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

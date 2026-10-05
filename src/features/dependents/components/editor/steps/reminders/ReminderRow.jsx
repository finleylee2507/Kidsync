import React from "react";
import {Grid, TextInput, UnstyledButton} from "@mantine/core";
import {TimeInput} from "@mantine/dates";
import {faTrashCan} from "@fortawesome/free-regular-svg-icons";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import ScheduleEditor from "./ScheduleEditor";
import reminderStyles from "../ReminderForm.module.css";

// Show "" for a missing value so inputs stay controlled; the stored value (e.g. time: null) is unchanged.
const controlled = (inputProps) => ({...inputProps, value: inputProps.value ?? ""});

// One reminder: time, task name, schedule editor and remove button.
const ReminderRow = ({form, index, isScheduleOpen, onScheduleOpenChange, onRemove, isMobile}) => {
    const reminderNumber = index + 1;

    return (
        <div>
            <Grid align="center" columns={30} gutter={isMobile ? "xs" : "md"}>
                <Grid.Col span={isMobile ? 10 : 6}>
                    {" "}
                    <TimeInput
                        format="12"
                        {...controlled(form.getInputProps(`reminders.${index}.time`))}
                        aria-label={`Time for reminder ${reminderNumber}`}
                        size="lg"
                        radius="md"
                    />
                </Grid.Col>
                <Grid.Col span={16}>
                    <TextInput
                        {...controlled(form.getInputProps(`reminders.${index}.taskName`))}
                        aria-label={`Task for reminder ${reminderNumber}`}
                        size="lg"
                        radius="md"
                    />
                </Grid.Col>
                <Grid.Col span={isMobile ? 3 : 7}>
                    <ScheduleEditor
                        form={form}
                        index={index}
                        isOpen={isScheduleOpen}
                        onOpenChange={onScheduleOpenChange}
                        isMobile={isMobile}
                    />
                </Grid.Col>
                <Grid.Col span={1}>
                    {/* type="button" so it never submits the step form. */}
                    <UnstyledButton
                        type="button"
                        aria-label={`Remove reminder ${reminderNumber}`}
                        onClick={() => onRemove(index)}
                    >
                        <FontAwesomeIcon
                            icon={faTrashCan}
                            size={isMobile ? "2xl" : "lg"}
                            className={reminderStyles.removeIcon}
                        />
                    </UnstyledButton>
                </Grid.Col>
            </Grid>
        </div>
    );
};

export default ReminderRow;

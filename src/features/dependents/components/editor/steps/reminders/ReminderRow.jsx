import React from "react";
import {Grid, TextInput, UnstyledButton} from "@mantine/core";
import {TimeInput} from "@mantine/dates";
import {faTrashCan} from "@fortawesome/free-regular-svg-icons";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import ScheduleEditor from "./ScheduleEditor";
import reminderStyles from "../ReminderForm.module.css";

const ReminderRow = ({form, index, isScheduleOpen, onScheduleOpen, onScheduleClose, onRemove, isMobile}) => {
    const reminderNumber = index + 1;

    return (
        <Grid align="center" columns={30} gutter={isMobile ? "xs" : "md"}>
            <Grid.Col span={isMobile ? 10 : 6}>
                <TimeInput
                    {...form.getInputProps(`reminders.${index}.time`)}
                    aria-label={`Time for reminder ${reminderNumber}`}
                    size={isMobile ? "md" : "lg"}
                    radius="md"
                />
            </Grid.Col>
            <Grid.Col span={isMobile ? 14 : 16}>
                <TextInput
                    {...form.getInputProps(`reminders.${index}.taskName`)}
                    aria-label={`Task for reminder ${reminderNumber}`}
                    size={isMobile ? "md" : "lg"}
                    radius="md"
                />
            </Grid.Col>
            <Grid.Col span={isMobile ? 3 : 7}>
                <ScheduleEditor
                    form={form}
                    index={index}
                    isOpen={isScheduleOpen}
                    onOpen={onScheduleOpen}
                    onClose={onScheduleClose}
                    isMobile={isMobile}
                />
            </Grid.Col>
            <Grid.Col span={isMobile ? 3 : 1}>
                <UnstyledButton
                    type="button"
                    aria-label={`Remove reminder ${reminderNumber}`}
                    onClick={() => onRemove(index)}
                >
                    <FontAwesomeIcon
                        icon={faTrashCan}
                        size={isMobile ? "xl" : "lg"}
                        className={reminderStyles.removeIcon}
                    />
                </UnstyledButton>
            </Grid.Col>
        </Grid>
    );
};

export default ReminderRow;

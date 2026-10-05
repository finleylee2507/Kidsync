import React, {forwardRef} from "react";
import {Button, Popover, Select, UnstyledButton} from "@mantine/core";
import {DatePickerInput} from "@mantine/dates";
import {faPenToSquare} from "@fortawesome/free-regular-svg-icons";
import {faPlus} from "@fortawesome/free-solid-svg-icons";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import WeekdayCheckboxes from "./WeekdayCheckboxes";
import {hasSchedule, isScheduleButtonFilled} from "./reminderRules";

const SCHEDULE_TYPES = [
    {value: "recurring", label: "Recurring"},
    {value: "oneTime", label: "One-time"},
];

// Desktop: labelled button. Mobile: large plus/pen icon inside a named, unstyled button.
// Popover.Target clones this with a ref and aria props, so both must reach the DOM element.
const ScheduleTrigger = forwardRef(({schedule, reminderNumber, isMobile, onOpen, ...targetProps}, ref) => {
    const icon = hasSchedule(schedule) ? faPenToSquare : faPlus;

    if (isMobile) {
        const action = hasSchedule(schedule) ? "Edit" : "Add";

        return (
            <UnstyledButton
                {...targetProps}
                ref={ref}
                type="button"
                aria-label={`${action} schedule for reminder ${reminderNumber}`}
                onClick={onOpen}
            >
                <FontAwesomeIcon icon={icon} size="2xl"/>
            </UnstyledButton>
        );
    }

    return (
        <Button
            {...targetProps}
            ref={ref}
            onClick={onOpen}
            color="indigo"
            variant={isScheduleButtonFilled(schedule) ? "filled" : "light"}
            leftIcon={<FontAwesomeIcon icon={icon}/>}
        >
            {hasSchedule(schedule) ? "Edit Schedule" : "Add Schedule"}
        </Button>
    );
});

ScheduleTrigger.displayName = "ScheduleTrigger";

// Popover for one reminder's schedule: type, then weekdays (recurring) or a date (one-time).
// `form` is the parent's Mantine form; `isOpen`/`onOpenChange` are controlled by the parent
// so validation can open the editor that holds an error.
const ScheduleEditor = ({form, index, isOpen, onOpenChange, isMobile}) => {
    const path = `reminders.${index}.schedule`;
    const schedule = form.values.reminders[index].schedule;
    const scheduleType = form.getInputProps(`${path}.scheduleType`).value;

    // Switching type clears the old weekdays/date before storing the new type.
    const handleTypeChange = (value) => {
        form.setFieldValue(`${path}.weekdays`, []);
        form.setFieldValue(`${path}.eventDate`, null);
        form.setFieldValue(`${path}.scheduleType`, value);
    };

    return (
        <Popover
            withArrow
            shadow="md"
            position="top-start"
            opened={isOpen}
            onOpen={() => onOpenChange(index, true)}
            onClose={() => onOpenChange(index, false)}
        >
            <Popover.Target>
                <ScheduleTrigger
                    schedule={schedule}
                    reminderNumber={index + 1}
                    isMobile={isMobile}
                    onOpen={() => onOpenChange(index, true)}
                />
            </Popover.Target>
            <Popover.Dropdown>
                <Select
                    label="Schedule type"
                    radius="md"
                    placeholder="Select one"
                    {...form.getInputProps(`${path}.scheduleType`)}
                    onChange={handleTypeChange}
                    size="md"
                    data={SCHEDULE_TYPES}
                    clearable
                />

                {scheduleType === "recurring" && (
                    <WeekdayCheckboxes {...form.getInputProps(`${path}.weekdays`)}/>
                )}

                {scheduleType === "oneTime" && (
                    <DatePickerInput
                        label="Event Date"
                        size="md"
                        {...form.getInputProps(`${path}.eventDate`)}
                        radius="md"
                    />
                )}
            </Popover.Dropdown>
        </Popover>
    );
};

export default ScheduleEditor;

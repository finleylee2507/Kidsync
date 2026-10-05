import React from "react";
import {Checkbox, Group} from "@mantine/core";
import {LetterF, LetterM, LetterS, LetterT, LetterW} from "tabler-icons-react";

// Mantine checkbox icon showing one bold letter (same icon whether checked or not).
const letterIcon = (Letter) => {
    const LetterIcon = ({className}) => <Letter className={className} strokeWidth={3}/>;
    return LetterIcon;
};

const WEEKDAYS = [
    {value: "Monday", icon: letterIcon(LetterM)},
    {value: "Tuesday", icon: letterIcon(LetterT)},
    {value: "Wednesday", icon: letterIcon(LetterW)},
    {value: "Thursday", icon: letterIcon(LetterT)},
    {value: "Friday", icon: letterIcon(LetterF)},
    {value: "Saturday", icon: letterIcon(LetterS)},
    {value: "Sunday", icon: letterIcon(LetterS)},
];

const CHECKED_STYLES = {input: {"&:checked": {backgroundColor: "#6147FF"}}};

// "Repeating on:" weekday picker for a recurring reminder.
const WeekdayCheckboxes = (inputProps) => (
    <Checkbox.Group label="Repeating on:" {...inputProps} size="sm">
        <Group>
            {WEEKDAYS.map((day) => (
                <Checkbox
                    key={day.value}
                    value={day.value}
                    aria-label={day.value}
                    icon={day.icon}
                    indeterminate
                    styles={CHECKED_STYLES}
                />
            ))}
        </Group>
    </Checkbox.Group>
);

export default WeekdayCheckboxes;

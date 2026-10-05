import React from "react";
import {Table, Text} from "@mantine/core";
import DetailFieldGrid from "./DetailFieldGrid";
import {formatReminderSchedule, toDisplayList} from "./detailFormatting";
import {convertTo12HourFormat} from "../../../../utils/time";

// Numbered reminder rows with 12-hour times and readable schedules.
const RemindersTable = ({reminders}) => {
    // "N/A" and a list dropped by the database both mean "no reminders".
    if (reminders === "N/A" || reminders === undefined || reminders === null) {
        return <Text>N/A</Text>;
    }

    const items = toDisplayList(reminders);

    return (
        <DetailFieldGrid cols={1}>
            {items.length > 0 ? (
                <Table>
                    <thead>
                    <tr>
                        <th></th>
                        <th>Name</th>
                        <th>Time</th>
                        <th>Schedule</th>
                    </tr>
                    </thead>

                    <tbody>
                    {items.map((item, index) => {
                        return (
                            <tr key={index}>
                                <td>
                                    <Text>{index + 1}</Text>
                                </td>
                                <td>
                                    <Text>{item.taskName}</Text>
                                </td>
                                <td>
                                    <Text>{convertTo12HourFormat(item.time)}</Text>
                                </td>
                                <td>
                                    <Text>{formatReminderSchedule(item.schedule)}</Text>
                                </td>
                            </tr>
                        );
                    })}
                    </tbody>
                </Table>
            ) : (
                <Text>N/A</Text>
            )}
        </DetailFieldGrid>
    );
};

export default RemindersTable;

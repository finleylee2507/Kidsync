import React from "react";
import {Anchor, Box, SimpleGrid, Table, Text} from "@mantine/core";
import {convertTo12HourFormat} from "../../../../utils/time";
import {toList} from "../../../../utils/list";
import {DOCUMENTS, isStoredFile} from "../../model/profileForm";
import {formatBirthday, formatReminderSchedule} from "./detailFormatting";

const FieldGrid = ({children}) => (
    <SimpleGrid cols={2} verticalSpacing="md" breakpoints={[{maxWidth: "md", cols: 1}]}>
        {children}
    </SimpleGrid>
);

const Field = ({label, value, children, important = false}) => (
    <div>
        <Text fz="sm" fw={600} c="dimmed">{label}</Text>
        {children ?? <Text fz={important ? 20 : "md"} fw={important ? 600 : 500}>{value}</Text>}
    </div>
);

export const EmergencyDetails = ({record}) => {
    const emergency = record.emergency;
    return (
        <Box pl="md" sx={{borderLeft: "4px solid #FF7676"}}>
            <FieldGrid>
                <Field label="Emergency Contact Name" value={emergency.emergencyContactName} important/>
                <Field label="Emergency Contact Phone" value={emergency.emergencyContactPhone} important/>
                <Field label="Emergency Contact Relationship" value={emergency.emergencyContactRelationship} important/>
            </FieldGrid>
        </Box>
    );
};

export const BasicDetails = ({record}) => {
    const basic = record.basic;
    return (
        <FieldGrid>
            <Field label="Name" value={`${basic.firstName} ${basic.lastName}`}/>
            <Field label="Birthday" value={formatBirthday(basic.birthday)}/>
            <Field label="Relationship" value={basic.relationship}/>
            <Field label="Preferred Pronouns" value={basic.preferredPronouns}/>
            <Field label="Sex" value={basic.sex}/>
            <Field label="Address" value={basic.address}/>
            <Field label="Phone Number" value={basic.phoneNumber}/>
        </FieldGrid>
    );
};

export const EducationDetails = ({record}) => {
    const education = record.education;
    return (
        <FieldGrid>
            <Field label="School Name" value={education.schoolName}/>
            <Field label="Teacher Name" value={education.teacherName}/>
            <Field label="Grade" value={education.grade}/>
            <Field label="Start Time" value={convertTo12HourFormat(education.startTime)}/>
            <Field label="End Time" value={convertTo12HourFormat(education.endTime)}/>
            <Field label="Bus Number" value={education.busNumber}/>
            <Field label="Bus Time" value={convertTo12HourFormat(education.busTime)}/>
        </FieldGrid>
    );
};

export const GeneralCareDetails = ({record}) => {
    const care = record.generalCare;
    return (
        <FieldGrid>
            <Field label="Routine Notes" value={care.routineNotes}/>
            <Field label="Extracurriculars" value={care.extracurriculars}/>
            <Field label="Allergies" value={care.allergies}/>
            <Field label="Current Medications" value={care.currentMedications}/>
            <Field label="Bed Time" value={convertTo12HourFormat(care.bedTime)}/>
            <Field label="Medication Schedule" value={care.medicationSchedule}/>
        </FieldGrid>
    );
};

export const DocumentDetails = ({record}) => (
    <FieldGrid>
        {DOCUMENTS.map(({field, label}) => {
            const file = record.documents[field];
            return (
                <Field key={field} label={label}>
                    {isStoredFile(file)
                        ? <Anchor href={file.fileLink} target="_blank">{file.fileName}</Anchor>
                        : <Text c="dimmed">Not uploaded</Text>}
                </Field>
            );
        })}
    </FieldGrid>
);

export const RemindersTable = ({reminders}) => {
    if (reminders.length === 0) {
        return <Text>N/A</Text>;
    }

    return (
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
            {reminders.map((item, index) => (
                <tr key={index}>
                    <td><Text>{index + 1}</Text></td>
                    <td><Text>{item.taskName}</Text></td>
                    <td><Text>{convertTo12HourFormat(item.time)}</Text></td>
                    <td><Text>{formatReminderSchedule(item.schedule)}</Text></td>
                </tr>
            ))}
            </tbody>
        </Table>
    );
};

// Saved as "N/A" when there are no reminders.
export const ReminderDetails = ({record}) => (
    <RemindersTable reminders={toList(record.reminders)}/>
);

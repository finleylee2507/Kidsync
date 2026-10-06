import React from "react";
import {Anchor, SimpleGrid, Table, Text} from "@mantine/core";
import {convertTo12HourFormat} from "../../../../utils/time";
import {toList} from "../../../../utils/list";
import {formatBirthday, formatFullName, formatReminderSchedule, isUploadedFile} from "./detailFormatting";

const FieldGrid = ({children, cols = 2}) => (
    <SimpleGrid cols={cols} breakpoints={[{maxWidth: "md", cols: 1}]}>
        {children}
    </SimpleGrid>
);

const Field = ({label, value, children, labelColor, padded = true}) => (
    <div>
        <Text fz="lg" fw="500" mt="2rem" color={labelColor}>{label}</Text>
        {children ?? <Text>{padded ? " " : ""}{value}</Text>}
    </div>
);

// The route has normalized the record before either owner or caretaker renders these sections.
export const EmergencyDetails = ({record}) => {
    const emergency = record.emergency;
    return (
        <FieldGrid>
            <Field label="Emergency Contact Name" value={emergency.emergencyContactName} labelColor="red"/>
            <Field label="Emergency Contact Phone" value={emergency.emergencyContactPhone} labelColor="red"/>
            <Field label="Emergency Contact Relationship" value={emergency.emergencyContactRelationship} labelColor="red"/>
        </FieldGrid>
    );
};

export const BasicDetails = ({record}) => {
    const basic = record.basic;
    return (
        <FieldGrid>
            <Field label="Name" value={formatFullName(basic)}/>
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
            <Field label="Bed Time" value={convertTo12HourFormat(care.bedTime)} padded={false}/>
            <Field label="Medication Schedule" value={care.medicationSchedule}/>
        </FieldGrid>
    );
};

const DOCUMENT_FIELDS = [
    {label: "Immunization File", key: "immunizationFile"},
    {label: "Insurance Card", key: "insuranceCard"},
    {label: "ESA Documents", key: "esaDocuments"},
    {label: "FSA Documents", key: "fsaDocuments"},
];

export const DocumentDetails = ({record}) => (
    <FieldGrid>
        {DOCUMENT_FIELDS.map(({label, key}) => {
            const file = record.documents[key];
            return (
                <Field key={key} label={label}>
                    {isUploadedFile(file)
                        ? <Anchor href={file.fileLink} target="_blank">{file.fileName}</Anchor>
                        : <Text c="red"> Not uploaded</Text>}
                </Field>
            );
        })}
    </FieldGrid>
);

export const ReminderDetails = ({record}) => {
    if (record.reminders === "N/A") {
        return <Text>N/A</Text>;
    }
    const reminders = toList(record.reminders);

    return (
        <FieldGrid cols={1}>
            {reminders.length > 0 ? (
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
            ) : <Text>N/A</Text>}
        </FieldGrid>
    );
};

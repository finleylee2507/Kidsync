import React from "react";
import {Accordion, Anchor, Button, Container, Group, SimpleGrid, Table, Text} from "@mantine/core";
import {convertTo12HourFormat} from "../../../../utils/time";
import {useObjectUrls} from "../../../../hooks/useObjectUrls";
import {isStoredFile, NOT_AVAILABLE} from "../../model/profileForm";
import styles from "./steps/DependentForm.module.css";

const DOCUMENT_ROWS = [
    {field: "immunizationFile", label: "Immunization File"},
    {field: "insuranceCard", label: "Insurance Card"},
    {field: "esaDocuments", label: "ESA Documents"},
    {field: "fsaDocuments", label: "FSA Documents"},
];

const displayText = (value) => {
    if (value === undefined || value === null || String(value).trim() === "") {
        return NOT_AVAILABLE;
    }
    return value;
};

const displayTime = (value) => value ? convertTo12HourFormat(value) : NOT_AVAILABLE;
const displayDate = (value) => value instanceof Date ? value.toLocaleDateString() : "";

const displaySchedule = (schedule) => {
    if (schedule.scheduleType === "recurring") {
        return `Weekly on ${schedule.weekdays.join(", ")}`;
    }
    return schedule.eventDate ? schedule.eventDate.toLocaleDateString() : NOT_AVAILABLE;
};

const ReviewField = ({label, highlight = false, children}) => (
    <div>
        <Text fz="lg" fw="500" mt="2rem">{label}</Text>
        <Text c={highlight ? "red" : undefined}>{children}</Text>
    </div>
);

// New files use preview URLs; edit mode can still show a file saved earlier.
const FileValue = ({file, previewUrl, storedFile}) => {
    if (file) {
        return <Anchor href={previewUrl} target="_blank">{file.name}</Anchor>;
    }
    if (isStoredFile(storedFile)) {
        return <Anchor href={storedFile.fileLink} target="_blank">{storedFile.fileName}</Anchor>;
    }
    return "Not Uploaded";
};

const ReviewSection = ({value, title, cols = 2, children}) => (
    <Accordion.Item value={value}>
        <Accordion.Control>{title}</Accordion.Control>
        <Accordion.Panel>
            <SimpleGrid cols={cols} breakpoints={[{maxWidth: "md", cols: 1}]}>
                {children}
            </SimpleGrid>
        </Accordion.Panel>
    </Accordion.Item>
);

const RemindersTable = ({reminders}) => {
    if (reminders.length === 0) {
        return <Text>{NOT_AVAILABLE}</Text>;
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
                    <td><Text>{displaySchedule(item.schedule)}</Text></td>
                </tr>
            ))}
            </tbody>
        </Table>
    );
};

// Final wizard step. The editor owns saving so Back/Next never resets the retry state.
const ReviewStep = ({forms, previous = null, prevStep, controller}) => {
    const {basic, emergency, education, generalCare, documents} = forms;
    const {save, isSaving} = controller;
    const previewUrls = useObjectUrls({profilePic: basic.profilePic, ...documents});

    return (
        <Container pb={40}>
            <div>
                <Text fz="xl" fw="700" mb="2rem" mt="2rem">Review</Text>
            </div>
            <Accordion variant="separated" radius="md">
                <ReviewSection value="basic" title="Basic Information">
                    <ReviewField label="Name">{`${basic.firstName} ${basic.lastName}`}</ReviewField>
                    <ReviewField label="Profile Picture" highlight>
                        <FileValue
                            file={basic.profilePic}
                            previewUrl={previewUrls.profilePic}
                            storedFile={previous?.basic?.profilePic}
                        />
                    </ReviewField>
                    <ReviewField label="Birthday">{displayDate(basic.birthday)}</ReviewField>
                    <ReviewField label="Relationship">{displayText(basic.relationship)}</ReviewField>
                    <ReviewField label="Preferred Pronouns">{displayText(basic.preferredPronouns)}</ReviewField>
                    <ReviewField label="Sex">{basic.sex}</ReviewField>
                    <ReviewField label="Address">{displayText(basic.address)}</ReviewField>
                    <ReviewField label="Phone Number">{displayText(basic.phoneNumber)}</ReviewField>
                </ReviewSection>

                <ReviewSection value="emergency" title="Emergency Information">
                    <ReviewField label="Emergency Contact Name">{emergency.emergencyContactName}</ReviewField>
                    <ReviewField label="Emergency Contact Phone">{emergency.emergencyContactPhone}</ReviewField>
                    <ReviewField label="Emergency Contact Relationship">
                        {emergency.emergencyContactRelationship}
                    </ReviewField>
                    {/* Medications are stored in general care and shown here for emergencies. */}
                    <ReviewField label="Current Medications">{displayText(generalCare.currentMedications)}</ReviewField>
                </ReviewSection>

                <ReviewSection value="education" title="Education Information">
                    <ReviewField label="School Name">{education.schoolName}</ReviewField>
                    <ReviewField label="Teacher Name">{education.teacherName}</ReviewField>
                    <ReviewField label="Grade">{education.grade}</ReviewField>
                    <ReviewField label="Start Time">{displayTime(education.startTime)}</ReviewField>
                    <ReviewField label="End Time">{displayTime(education.endTime)}</ReviewField>
                    <ReviewField label="Bus Number">{displayText(education.busNumber)}</ReviewField>
                    <ReviewField label="Bus Time">{displayTime(education.busTime)}</ReviewField>
                </ReviewSection>

                <ReviewSection value="generalCare" title="General Care Information">
                    <ReviewField label="Routine Notes">{displayText(generalCare.routineNotes)}</ReviewField>
                    <ReviewField label="Extracurriculars">{displayText(generalCare.extracurriculars)}</ReviewField>
                    <ReviewField label="Bed Time">{displayTime(generalCare.bedTime)}</ReviewField>
                    <ReviewField label="Allergies">{displayText(generalCare.allergies)}</ReviewField>
                    <ReviewField label="Medication Schedule">{displayText(generalCare.medicationSchedule)}</ReviewField>
                </ReviewSection>

                <ReviewSection value="documents" title="Documents">
                    {DOCUMENT_ROWS.map(({field, label}) => (
                        <ReviewField key={field} label={label} highlight>
                            <FileValue
                                file={documents[field]}
                                previewUrl={previewUrls[field]}
                                storedFile={previous?.documents?.[field]}
                            />
                        </ReviewField>
                    ))}
                </ReviewSection>

                <ReviewSection value="reminders" title="Reminders" cols={1}>
                    <div><RemindersTable reminders={forms.reminders.reminders}/></div>
                </ReviewSection>
            </Accordion>
            <Group position="right" mt="md">
                <Button
                    name="prevButton"
                    onClick={prevStep}
                    disabled={isSaving}
                    classNames={{root: styles.backButton}}
                >
                    Back
                </Button>
                <Button
                    name="nextButton"
                    onClick={() => save(forms)}
                    loading={isSaving}
                    disabled={isSaving}
                    classNames={{root: styles.submitButton}}
                >
                    Submit
                </Button>
            </Group>
        </Container>
    );
};

export default ReviewStep;

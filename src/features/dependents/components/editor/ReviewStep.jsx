import React from "react";
import {Accordion, Anchor, Button, Container, Group, SimpleGrid, Text} from "@mantine/core";
import {convertTo12HourFormat} from "../../../../utils/time";
import {useObjectUrls} from "../../../../hooks/useObjectUrls";
import {DOCUMENTS, isStoredFile} from "../../model/profileForm";
import {RemindersTable} from "../details/DetailSectionBodies";

const displayText = (value) => {
    return value.trim() ? value : "N/A";
};

const ReviewField = ({label, children}) => (
    <div>
        <Text fz="sm" fw={600} c="dimmed">{label}</Text>
        <Text>{children}</Text>
    </div>
);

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
            <SimpleGrid cols={cols} verticalSpacing="md" breakpoints={[{maxWidth: "md", cols: 1}]}>
                {children}
            </SimpleGrid>
        </Accordion.Panel>
    </Accordion.Item>
);

const ReviewStep = ({forms, previous, isSaving, onSubmit, prevStep}) => {
    const {basic, emergency, education, generalCare, documents} = forms;
    const previewUrls = useObjectUrls({profilePic: basic.profilePic, ...documents});

    return (
        <Container pb={40}>
            <div>
                <Text fz="xl" fw="700" mb="2rem" mt="2rem">Review</Text>
            </div>
            <Accordion variant="separated" radius="md">
                <ReviewSection value="basic" title="Basic Information">
                    <ReviewField label="Name">{`${basic.firstName} ${basic.lastName}`}</ReviewField>
                    <ReviewField label="Profile Picture">
                        <FileValue
                            file={basic.profilePic}
                            previewUrl={previewUrls.profilePic}
                            storedFile={previous?.basic.profilePic}
                        />
                    </ReviewField>
                    <ReviewField label="Birthday">{basic.birthday.toLocaleDateString()}</ReviewField>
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
                </ReviewSection>

                <ReviewSection value="education" title="Education Information">
                    <ReviewField label="School Name">{displayText(education.schoolName)}</ReviewField>
                    <ReviewField label="Teacher Name">{displayText(education.teacherName)}</ReviewField>
                    <ReviewField label="Grade">{education.grade || "N/A"}</ReviewField>
                    <ReviewField label="Start Time">{convertTo12HourFormat(education.startTime)}</ReviewField>
                    <ReviewField label="End Time">{convertTo12HourFormat(education.endTime)}</ReviewField>
                    <ReviewField label="Bus Number">{displayText(education.busNumber)}</ReviewField>
                    <ReviewField label="Bus Time">{convertTo12HourFormat(education.busTime)}</ReviewField>
                </ReviewSection>

                <ReviewSection value="generalCare" title="General Care Information">
                    <ReviewField label="Routine Notes">{displayText(generalCare.routineNotes)}</ReviewField>
                    <ReviewField label="Extracurriculars">{displayText(generalCare.extracurriculars)}</ReviewField>
                    <ReviewField label="Bed Time">{convertTo12HourFormat(generalCare.bedTime)}</ReviewField>
                    <ReviewField label="Allergies">{displayText(generalCare.allergies)}</ReviewField>
                    <ReviewField label="Current Medications">{displayText(generalCare.currentMedications)}</ReviewField>
                    <ReviewField label="Medication Schedule">{displayText(generalCare.medicationSchedule)}</ReviewField>
                </ReviewSection>

                <ReviewSection value="documents" title="Documents">
                    {DOCUMENTS.map(({field, label}) => (
                        <ReviewField key={field} label={label}>
                            <FileValue
                                file={documents[field]}
                                previewUrl={previewUrls[field]}
                                storedFile={previous?.documents[field]}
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
                    variant="outline"
                >
                    Back
                </Button>
                <Button
                    name="nextButton"
                    onClick={onSubmit}
                    loading={isSaving}
                    disabled={isSaving}
                >
                    Save profile
                </Button>
            </Group>
        </Container>
    );
};

export default ReviewStep;

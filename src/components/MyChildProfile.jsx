import React from "react";
import {Accordion} from "@mantine/core";
import {
    DetailPageLayout,
    DetailSection,
    BasicDetails,
    DocumentDetails,
    EducationDetails,
    EmergencyDetails,
    GeneralCareDetails,
    ReminderDetails,
} from "./ChildDetails";

const MyChildProfile = ({dependent, onBack}) => (
    <DetailPageLayout child={dependent} onBack={onBack}>
        <Accordion variant="separated" radius="md">
            <DetailSection value="emergency" title="Emergency Information">
                <EmergencyDetails record={dependent}/>
            </DetailSection>

            <DetailSection value="basic" title="Basic Information">
                <BasicDetails record={dependent}/>
            </DetailSection>

            <DetailSection value="education" title="Education Information">
                <EducationDetails record={dependent}/>
            </DetailSection>

            <DetailSection value="general" title="General Care Information">
                <GeneralCareDetails record={dependent}/>
            </DetailSection>

            <DetailSection value="documents" title="Documents">
                <DocumentDetails record={dependent}/>
            </DetailSection>

            <DetailSection value="reminders" title="Reminders for Caretakers">
                <ReminderDetails record={dependent}/>
            </DetailSection>
        </Accordion>
    </DetailPageLayout>
);

export default MyChildProfile;

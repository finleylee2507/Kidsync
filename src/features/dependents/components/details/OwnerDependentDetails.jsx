import React from "react";
import {Accordion, Avatar, Group, Text} from "@mantine/core";
import DetailPageLayout from "./DetailPageLayout";
import DetailSection from "./DetailSection";
import {
    BasicDetails,
    DocumentDetails,
    EducationDetails,
    EmergencyDetails,
    GeneralCareDetails,
    ReminderDetails,
} from "./DetailSectionBodies";

const OwnerDependentDetails = ({dependent, onBack}) => {
    const {firstName, lastName, profilePic} = dependent.basic;
    const title = (
        <Group noWrap my={20}>
            <Avatar src={profilePic.fileLink} size={94} radius="md"/>
            <div>
                <Text fz="sm" tt="uppercase" fw={700} c="dimmed">Dependent</Text>
                <Text fz="xl" fw={500}>{`${firstName} ${lastName}`}</Text>
            </div>
        </Group>
    );

    return (
        <DetailPageLayout onBack={onBack} title={title}>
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
};

export default OwnerDependentDetails;

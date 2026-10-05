import React from "react";
import {Accordion} from "@mantine/core";
import {DependentImage} from "./DependentImage";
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
import {formatFullName} from "./detailFormatting";

// Owner view: every section is visible and starts collapsed.
const OwnerDependentDetails = ({dependent, onBack}) => {
    const title = (
        <DependentImage
            avatar={dependent.basic?.profilePic?.fileLink}
            name={formatFullName(dependent.basic)}
            title="Dependent"
        />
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

                <DetailSection value="documents" title="Documents Upload">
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

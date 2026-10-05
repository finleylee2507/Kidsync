import React from "react";
import {Accordion, Paper, Text} from "@mantine/core";
import DetailPageLayout from "../../dependents/components/details/DetailPageLayout";
import DetailSection from "../../dependents/components/details/DetailSection";
import {
    BasicDetails,
    DocumentDetails,
    EducationDetails,
    EmergencyDetails,
    GeneralCareDetails,
    ReminderDetails,
} from "../../dependents/components/details/DetailSectionBodies";
import {
    canShowEmergency,
    emptyAccessMessage,
    hasVisibleInformation,
    normalizePermissions,
} from "../../sharing/model/permissions";

// Caretaker view: sections follow the current grant. Emergency appears only
// after the explicit emergency action and opens immediately.
const ClientProfile = ({client, permissions, showEmergency = false, onBack}) => {
    const granted = normalizePermissions(permissions);
    const isVisible = hasVisibleInformation(granted, showEmergency);
    const title = (
        <Text fz="xl" fw="700" mb="2rem">
            Client Information
        </Text>
    );

    return (
        <DetailPageLayout onBack={onBack} title={title}>
            {!isVisible && (
                <Text role="status" my="md">
                    {emptyAccessMessage(granted, showEmergency)}
                </Text>
            )}

            {isVisible && (
                <Accordion variant="separated" defaultValue={["emergency"]} radius="md">
                    {canShowEmergency(granted, showEmergency) && (
                        <DetailSection value="emergency" title="Emergency Information">
                            <EmergencyDetails record={client}/>
                        </DetailSection>
                    )}

                    <DetailSection value="basic" title="Basic Information" hasAccess={granted.includes("basic")}>
                        <BasicDetails record={client}/>
                    </DetailSection>

                    <DetailSection
                        value="education"
                        title="Education Information"
                        hasAccess={granted.includes("education")}
                    >
                        <EducationDetails record={client}/>
                    </DetailSection>

                    <DetailSection
                        value="general"
                        title="General Care Information"
                        hasAccess={granted.includes("generalCare")}
                    >
                        <GeneralCareDetails record={client}/>
                    </DetailSection>

                    <DetailSection value="documents" title="Documents" hasAccess={granted.includes("documents")}>
                        <DocumentDetails record={client}/>
                    </DetailSection>

                    <DetailSection
                        value="reminders"
                        title="Reminders for Caretakers"
                        hasAccess={granted.includes("reminders")}
                    >
                        <Paper withBorder radius="md" p="lg" mb="lg">
                            <ReminderDetails record={client}/>
                        </Paper>
                    </DetailSection>
                </Accordion>
            )}
        </DetailPageLayout>
    );
};

export default ClientProfile;

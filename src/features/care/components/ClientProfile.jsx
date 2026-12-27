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

// Emergency info only shows when the caretaker opens the page with the "Emergency info" button.
const ClientProfile = ({client, permissions, showEmergency, onBack}) => {
    const hasOtherAccess = permissions.some((permission) => permission !== "emergency");

    return (
        <DetailPageLayout child={client} onBack={onBack}>
            {!showEmergency && !hasOtherAccess ? (
                <Text role="status" my="md">
                    Only emergency information is shared with you. Return to Shared with Me and choose Emergency info.
                </Text>
            ) : (
                <Accordion multiple variant="separated" defaultValue={["emergency"]} radius="md">
                    {showEmergency && (
                        <DetailSection
                            value="emergency"
                            title="Emergency Information"
                            hasAccess={permissions.includes("emergency")}
                        >
                            <EmergencyDetails record={client}/>
                        </DetailSection>
                    )}

                    <DetailSection value="basic" title="Basic Information" hasAccess={permissions.includes("basic")}>
                        <BasicDetails record={client}/>
                    </DetailSection>

                    <DetailSection
                        value="education"
                        title="Education Information"
                        hasAccess={permissions.includes("education")}
                    >
                        <EducationDetails record={client}/>
                    </DetailSection>

                    <DetailSection
                        value="general"
                        title="General Care Information"
                        hasAccess={permissions.includes("generalCare")}
                    >
                        <GeneralCareDetails record={client}/>
                    </DetailSection>

                    <DetailSection value="documents" title="Documents" hasAccess={permissions.includes("documents")}>
                        <DocumentDetails record={client}/>
                    </DetailSection>

                    <DetailSection
                        value="reminders"
                        title="Reminders for Caretakers"
                        hasAccess={permissions.includes("reminders")}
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

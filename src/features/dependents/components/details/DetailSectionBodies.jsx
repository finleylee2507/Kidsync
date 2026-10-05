import React from "react";
import DetailField, {DetailValue} from "./DetailField";
import DetailFieldGrid from "./DetailFieldGrid";
import DocumentLink from "./DocumentLink";
import RemindersTable from "./RemindersTable";
import {
    BASIC_FIELDS,
    DOCUMENT_FIELDS,
    EDUCATION_FIELDS,
    EMERGENCY_FIELDS,
    GENERAL_CARE_FIELDS,
} from "./detailSections";

// Renders a list of field definitions for one record.
export const FieldList = ({record, fields, labelColor}) => {
    return (
        <DetailFieldGrid>
            {fields.map((field) => (
                <DetailField key={field.label} label={field.label} labelColor={labelColor}>
                    <DetailValue value={field.getValue(record)} padded={field.padded !== false}/>
                </DetailField>
            ))}
        </DetailFieldGrid>
    );
};

export const EmergencyDetails = ({record}) => {
    return <FieldList record={record} fields={EMERGENCY_FIELDS} labelColor="red"/>;
};

export const BasicDetails = ({record}) => {
    return <FieldList record={record} fields={BASIC_FIELDS}/>;
};

export const EducationDetails = ({record}) => {
    return <FieldList record={record} fields={EDUCATION_FIELDS}/>;
};

export const GeneralCareDetails = ({record}) => {
    return <FieldList record={record} fields={GENERAL_CARE_FIELDS}/>;
};

export const DocumentDetails = ({record}) => {
    return (
        <DetailFieldGrid>
            {DOCUMENT_FIELDS.map((field) => (
                <DetailField key={field.key} label={field.label}>
                    <DocumentLink file={record?.documents?.[field.key]}/>
                </DetailField>
            ))}
        </DetailFieldGrid>
    );
};

export const ReminderDetails = ({record}) => {
    return <RemindersTable reminders={record?.reminders}/>;
};

import React, {useEffect} from "react";
import {Button, FileInput, Group, Text} from "@mantine/core";
import {useForm} from "@mantine/form";
import RecentUpload from "./RecentUpload";
import styles from "./DependentForm.module.css";

// Upload fields in display order; labels are unchanged from the original form.
const DOCUMENT_INPUTS = [
    {field: "immunizationFile", label: "Immunization Records"},
    {field: "insuranceCard", label: "Insurance Card"},
    {field: "esaDocuments", label: "ESA Documents"},
    {field: "fsaDocuments", label: "FSA Documents"},
];

const DocumentsForm = ({
                           formData,
                           nextStep,
                           prevStep,
                           setFormData,
                           isEditMode,
                           oldFormData,
                       }) => {
    const form = useForm({
        initialValues: {
            immunizationFile: null,
            insuranceCard: null,
            esaDocuments: null,
            fsaDocuments: null,
        },
        validate: {},
    });

    useEffect(() => {
        form.setValues(formData);
    }, [formData]);

    // Keep unsaved edits from this step when going back.
    const handleBack = () => {
        setFormData(form.values);
        prevStep();
    };

    return (
        <div>
            <Text fz="xl" fw="700" mb="2rem" mt="2rem">
                Upload Documents:
            </Text>
            <form
                onSubmit={form.onSubmit((values) => {
                    setFormData(values);
                    nextStep();
                })}
            >
                {DOCUMENT_INPUTS.map(({field, label}) => (
                    <React.Fragment key={field}>
                        <FileInput
                            label={label}
                            {...form.getInputProps(field)}
                            size="lg"
                            radius="md"
                        />
                        {isEditMode && (
                            <RecentUpload
                                storedFile={oldFormData?.[field]}
                                hasNewFile={Boolean(form.values[field])}
                            />
                        )}
                    </React.Fragment>
                ))}

                <Group position="right" mt="md" pb="md">
                    <Button
                        name="prevButton"
                        onClick={handleBack}
                        classNames={{root: styles.backButton}}
                    >
                        Back
                    </Button>
                    <Button
                        type="submit"
                        name="nextButton"
                        classNames={{root: styles.nextButton}}
                    >
                        Next
                    </Button>
                </Group>
            </form>
        </div>
    );
};

export default DocumentsForm;

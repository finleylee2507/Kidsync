import React from "react";
import {Button, FileInput, Group, Text} from "@mantine/core";
import {useForm} from "@mantine/form";
import RecentUpload from "./RecentUpload";
import {DOCUMENTS} from "../../../model/profileForm";
import styles from "./DependentForm.module.css";

const DocumentsForm = ({formData, nextStep, prevStep, setFormData, savedDocuments}) => {
    const form = useForm({
        initialValues: formData,
    });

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
                {DOCUMENTS.map(({field, label}) => (
                    <React.Fragment key={field}>
                        <FileInput
                            label={label}
                            {...form.getInputProps(field)}
                            size="lg"
                            radius="md"
                        />
                        <RecentUpload
                            storedFile={savedDocuments?.[field]}
                            hasNewFile={Boolean(form.values[field])}
                        />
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

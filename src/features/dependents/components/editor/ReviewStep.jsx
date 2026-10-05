import React from "react";
import {Button, Container, Group, Text} from "@mantine/core";
import DependentReview from "./DependentReview";
import {useObjectUrls} from "../../../../hooks/useObjectUrls";
import styles from "./steps/DependentForm.module.css";

// Last wizard step: summary plus Back/Submit. `previous` is the stored record when editing.
const ReviewStep = ({forms, previous = null, prevStep, controller}) => {
    const {save, isSaving} = controller;
    const previewUrls = useObjectUrls({profilePic: forms.basic.profilePic, ...forms.documents});

    return (
        <Container pb={40}>
            <div>
                <Text fz="xl" fw="700" mb="2rem" mt="2rem">
                    Review
                </Text>
            </div>

            <DependentReview forms={forms} previous={previous} previewUrls={previewUrls}/>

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
                    classNames={{root: styles.submitButton}}
                >
                    Submit
                </Button>
            </Group>
        </Container>
    );
};

export default ReviewStep;

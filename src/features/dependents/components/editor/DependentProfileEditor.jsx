import React, {useState} from "react";
import BasicForm from "./steps/BasicForm";
import EmergencyForm from "./steps/EmergencyForm";
import EducationForm from "./steps/EducationForm";
import GeneralCareForm from "./steps/GeneralCareForm";
import DocumentsForm from "./steps/DocumentsForm";
import ReminderForm from "./steps/ReminderForm";
import {createEmptyForms, hydrateForms} from "../../model/profileForm";
import ReviewStep from "./ReviewStep";
import WizardShell from "./WizardShell";
import {useDependentSave} from "../../hooks/useDependentSave";

const LAST_STEP = 6;

// Pass `dependent` to edit an existing record, leave it out to create one.
const DependentProfileEditor = ({user, allUsers, dependent = null, onSaved, onReturn}) => {
    const {save, isSaving} = useDependentSave({user, allUsers, dependent, onSaved});
    const [forms, setForms] = useState(() => (dependent ? hydrateForms(dependent) : createEmptyForms()));
    const [step, setStep] = useState(0);

    const saveSection = (section) => (values) => {
        setForms((current) => ({...current, [section]: values}));
    };

    const nextStep = () => {
        setStep(step + 1);
    };

    const prevStep = () => {
        setStep(step - 1);
    };

    const stepNavigation = {nextStep, prevStep};

    const steps = [
        <BasicForm
            formData={forms.basic}
            setFormData={saveSection("basic")}
            nextStep={nextStep}
            savedPicture={dependent?.basic.profilePic}
        />,
        <EmergencyForm formData={forms.emergency} setFormData={saveSection("emergency")} {...stepNavigation}/>,
        <EducationForm formData={forms.education} setFormData={saveSection("education")} {...stepNavigation}/>,
        <GeneralCareForm formData={forms.generalCare} setFormData={saveSection("generalCare")} {...stepNavigation}/>,
        <DocumentsForm
            formData={forms.documents}
            setFormData={saveSection("documents")}
            {...stepNavigation}
            savedDocuments={dependent?.documents}
        />,
        <ReminderForm formData={forms.reminders} setFormData={saveSection("reminders")} {...stepNavigation}/>,
        <ReviewStep
            forms={forms}
            previous={dependent}
            isSaving={isSaving}
            onSubmit={() => save(forms)}
            prevStep={prevStep}
        />,
    ];

    return (
        <WizardShell step={step} lastStep={LAST_STEP} onReturn={onReturn}>
            {steps[step]}
        </WizardShell>
    );
};

export default DependentProfileEditor;

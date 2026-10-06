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

// Seven-step create/edit flow. `dependent` (stored record) switches to edit mode.
// The draft is hydrated once; later live updates of the same record do not reset it.
// Give the component a `key` of the record ID so a different record starts a fresh draft.
const DependentProfileEditor = ({user, allUsers, dependent = null, onSaved, onReturn}) => {
    const isEditMode = Boolean(dependent);
    const saveController = useDependentSave({user, allUsers, dependent, onSaved});
    const [forms, setForms] = useState(() => (dependent ? hydrateForms(dependent) : createEmptyForms()));
    const [step, setStep] = useState(0);

    const saveSection = (section) => (values) => {
        setForms((current) => ({...current, [section]: values}));
    };

    const nextStep = () => {
        setStep((current) => Math.min(current + 1, LAST_STEP));
    };

    const prevStep = () => {
        setStep((current) => Math.max(current - 1, 0));
    };

    const stepNavigation = {nextStep, prevStep};

    const steps = [
        <BasicForm
            formData={forms.basic}
            setFormData={saveSection("basic")}
            nextStep={nextStep}
            isEditMode={isEditMode}
            oldFormData={dependent?.basic ?? null}
        />,
        <EmergencyForm formData={forms.emergency} setFormData={saveSection("emergency")} {...stepNavigation}/>,
        <EducationForm formData={forms.education} setFormData={saveSection("education")} {...stepNavigation}/>,
        <GeneralCareForm formData={forms.generalCare} setFormData={saveSection("generalCare")} {...stepNavigation}/>,
        <DocumentsForm
            formData={forms.documents}
            setFormData={saveSection("documents")}
            {...stepNavigation}
            isEditMode={isEditMode}
            oldFormData={dependent?.documents ?? null}
        />,
        <ReminderForm formData={forms.reminders} setFormData={saveSection("reminders")} {...stepNavigation}/>,
        <ReviewStep forms={forms} previous={dependent} controller={saveController} prevStep={prevStep}/>,
    ];

    return (
        <WizardShell step={step} lastStep={LAST_STEP} onReturn={onReturn}>
            {steps[step]}
        </WizardShell>
    );
};

export default DependentProfileEditor;

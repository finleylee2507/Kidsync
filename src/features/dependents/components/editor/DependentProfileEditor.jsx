import React, {useMemo, useState} from "react";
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

const SECTIONS = ["basic", "emergency", "education", "generalCare", "documents", "reminders"];
const LAST_STEP = SECTIONS.length;

// Seven-step create/edit flow. `dependent` (stored record) switches to edit mode.
// The draft is hydrated once; later live updates of the same record do not reset it.
// Give the component a `key` of the record ID so a different record starts a fresh draft.
const DependentProfileEditor = ({user, allUsers, dependent = null, onSaved, onReturn}) => {
    const isEditMode = Boolean(dependent);
    const saveController = useDependentSave({user, allUsers, dependent, onSaved});
    const [forms, setForms] = useState(() => (dependent ? hydrateForms(dependent) : createEmptyForms()));
    const [step, setStep] = useState(0);

    // One stable setter per section, e.g. setters.basic(values).
    const setters = useMemo(() => {
        const result = {};

        SECTIONS.forEach((section) => {
            result[section] = (values) => {
                setForms((current) => ({...current, [section]: values}));
            };
        });

        return result;
    }, []);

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
            setFormData={setters.basic}
            nextStep={nextStep}
            isEditMode={isEditMode}
            oldFormData={dependent?.basic ?? null}
        />,
        <EmergencyForm formData={forms.emergency} setFormData={setters.emergency} {...stepNavigation}/>,
        <EducationForm formData={forms.education} setFormData={setters.education} {...stepNavigation}/>,
        <GeneralCareForm formData={forms.generalCare} setFormData={setters.generalCare} {...stepNavigation}/>,
        <DocumentsForm
            formData={forms.documents}
            setFormData={setters.documents}
            {...stepNavigation}
            isEditMode={isEditMode}
            oldFormData={dependent?.documents ?? null}
        />,
        <ReminderForm formData={forms.reminders} setFormData={setters.reminders} {...stepNavigation}/>,
        <ReviewStep forms={forms} previous={dependent} controller={saveController} prevStep={prevStep}/>,
    ];

    return (
        <WizardShell step={step} lastStep={LAST_STEP} onReturn={onReturn}>
            {steps[step]}
        </WizardShell>
    );
};

export default DependentProfileEditor;

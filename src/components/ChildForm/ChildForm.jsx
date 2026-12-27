import React, {useState} from "react";
import BasicForm from "./BasicForm";
import EmergencyForm from "./EmergencyForm";
import EducationForm from "./EducationForm";
import GeneralCareForm from "./GeneralCareForm";
import DocumentsForm from "./DocumentsForm";
import ReminderForm from "./ReminderForm";
import {createEmptyForms, hydrateForms} from "../../helpers/childForm";
import ReviewStep from "./ReviewStep";
import WizardShell from "./WizardShell";
import {useSaveChild} from "./useSaveChild";

const LAST_STEP = 6;

// Pass `dependent` to edit an existing record, leave it out to create one.
const ChildForm = ({user, dependent = null, onSaved, onReturn}) => {
    const {save, isSaving} = useSaveChild({user, dependent, onSaved});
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

export default ChildForm;

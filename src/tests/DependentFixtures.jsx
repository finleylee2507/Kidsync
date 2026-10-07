import React from "react";
import {useNavigate} from "react-router-dom";
import DependentProfileEditor from "../features/dependents/components/editor/DependentProfileEditor";
import ReviewStep from "../features/dependents/components/editor/ReviewStep";
import {useDependentSave} from "../features/dependents/hooks/useDependentSave";

export const EditorFixture = (props) => {
    const navigate = useNavigate();
    const back = () => navigate("/dependents");

    return <DependentProfileEditor {...props} onSaved={back} onReturn={back}/>;
};

export const ReviewFixture = ({forms, previous = null, user, allUsers, prevStep}) => {
    const navigate = useNavigate();
    const {save, isSaving} = useDependentSave({user, allUsers, dependent: previous,
        onSaved: () => navigate("/dependents")});

    return <ReviewStep forms={forms} previous={previous} isSaving={isSaving}
        onSubmit={() => save(forms)} prevStep={prevStep}/>;
};

import React from "react";
import {useNavigate} from "react-router-dom";
import ChildForm from "../ChildForm";
import ReviewStep from "../ReviewStep";
import {useSaveChild} from "../useSaveChild";

export const EditorFixture = (props) => {
    const navigate = useNavigate();
    const back = () => navigate("/dependents");

    return <ChildForm {...props} onSaved={back} onReturn={back}/>;
};

export const ReviewFixture = ({forms, previous = null, user, prevStep}) => {
    const navigate = useNavigate();
    const {save, isSaving} = useSaveChild({user, dependent: previous,
        onSaved: () => navigate("/dependents")});

    return <ReviewStep forms={forms} previous={previous} isSaving={isSaving}
        onSubmit={() => save(forms)} prevStep={prevStep}/>;
};

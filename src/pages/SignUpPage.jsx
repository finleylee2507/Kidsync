import React from "react";
import {useNavigate} from "react-router-dom";
import SignUpForm from "../features/auth/components/SignUpForm";
import {paths} from "../routes/paths";

const SignUpPage = () => {
    const navigate = useNavigate();

    return <SignUpForm onComplete={() => navigate(paths.signIn)} signInHref={paths.signIn}/>;
};

export default SignUpPage;

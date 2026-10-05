import React from "react";
import ResetPasswordForm from "../features/auth/components/ResetPasswordForm";
import {paths} from "../routes/paths";

const ResetPasswordPage = () => <ResetPasswordForm signInHref={paths.signIn}/>;

export default ResetPasswordPage;

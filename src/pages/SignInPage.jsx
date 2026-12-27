import React from "react";
import {Navigate} from "react-router-dom";
import {useSignInController} from "../features/auth/hooks/useSignInController";
import SignInForm from "../features/auth/components/SignInForm";
import SignInHero from "../features/auth/components/SignInHero";
import styles from "../features/auth/components/Auth.module.css";

const SignInPage = () => {
    const signIn = useSignInController();

    if (signIn.destination) {
        return <Navigate to={signIn.destination}/>;
    }

    return (
        <div className={styles.bigContainer}>
            <SignInHero/>
            <div className={styles.signInColumn} id="signInColumn">
                <SignInForm signIn={signIn}/>
            </div>
        </div>
    );
};

export default SignInPage;

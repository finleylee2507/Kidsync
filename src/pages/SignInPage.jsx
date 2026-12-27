import React from "react";
import {Navigate} from "react-router-dom";
import {useSignInController, SignInForm, SignInHero} from "../components/SignIn";
import styles from "../styles/Auth.module.css";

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

import React from "react";
import {Navigate} from "react-router-dom";
import {useExplore, useSignInController, SignInForm, SignInHero} from "../components/SignIn";
import styles from "../styles/Auth.module.css";

const SignInPage = () => {
    const explore = useExplore();
    const signIn = useSignInController({isPaused: Boolean(explore.startingRole)});

    if (signIn.destination) {
        return <Navigate to={signIn.destination}/>;
    }

    return (
        <div className={styles.bigContainer}>
            <SignInHero explore={explore} isSigningIn={signIn.isBusy}/>
            <div className={styles.signInColumn} id="signInColumn">
                <SignInForm signIn={signIn}/>
            </div>
        </div>
    );
};

export default SignInPage;

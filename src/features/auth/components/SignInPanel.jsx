import React from "react";
import styles from "./Auth.module.css";
import useSignInController from "../hooks/useSignInController";
import SignInForm from "./SignInForm";
import SignInHero from "./SignInHero";
import SignInNotices from "./SignInNotices";

// Sign-in page for an already-known session user. It never subscribes to auth itself.
const SignInPanel = ({sessionUser, allUsers, dataError = null, onNavigate, signUpHref, resetHref}) => {
    const signIn = useSignInController({sessionUser, allUsers, dataError, onNavigate});

    const notices = (
        <SignInNotices
            hasDataError={signIn.hasDataError}
            alertMessage={signIn.alertMessage}
            onDismissAlert={signIn.dismissAlert}
            providerNotice={signIn.providerNotice}
            onContinue={signIn.continueToKidsync}
            statusMessage={signIn.statusMessage}
        />
    );

    return (
        <div className={styles.bigContainer}>
            <SignInHero/>
            <div className={styles.signInColumn} id="signInColumn">
                <SignInForm
                    notices={notices}
                    pendingSignIn={signIn.pendingSignIn}
                    isBusy={signIn.isBusy}
                    onEmailSignIn={signIn.signInWithEmail}
                    onGoogleSignIn={signIn.signInWithGoogle}
                    signUpHref={signUpHref}
                    resetHref={resetHref}
                />
            </div>
        </div>
    );
};

export default SignInPanel;

import React from "react";
import {Navigate} from "react-router-dom";
import {useSession} from "../hooks/useSession";
import useSignInController from "../features/auth/hooks/useSignInController";
import SignInForm from "../features/auth/components/SignInForm";
import SignInHero from "../features/auth/components/SignInHero";
import SignInNotices from "../features/auth/components/SignInNotices";
import {paths} from "../routes/paths";
import styles from "../features/auth/components/Auth.module.css";

const SignInPage = () => {
    const {user, allUsers, usersError} = useSession();
    const signIn = useSignInController({user, allUsers, dataError: usersError});

    // Keep navigation in the page, based on the current session—not an old callback.
    if (signIn.destination) {
        return <Navigate to={signIn.destination === "setup" ? paths.accountSetup : paths.home}/>;
    }

    return (
        <div className={styles.bigContainer}>
            <SignInHero/>
            <div className={styles.signInColumn} id="signInColumn">
                <SignInForm
                    notices={
                        <SignInNotices
                            hasDataError={signIn.hasDataError}
                            alertMessage={signIn.alertMessage}
                            onDismissAlert={signIn.dismissAlert}
                            providerNotice={signIn.providerNotice}
                            onContinue={signIn.continueToKidsync}
                            statusMessage={signIn.statusMessage}
                        />
                    }
                    pendingSignIn={signIn.pendingSignIn}
                    isBusy={signIn.isBusy}
                    onEmailSignIn={signIn.signInWithEmail}
                    onGoogleSignIn={signIn.signInWithGoogle}
                    signUpHref={paths.signUp}
                    resetHref={paths.resetPassword}
                />
            </div>
        </div>
    );
};

export default SignInPage;

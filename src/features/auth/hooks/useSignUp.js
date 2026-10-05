import {useEffect, useRef, useState} from "react";
import {createUserAccountWithEmail, signOut} from "../../../services/firebase/auth";
import {useMountedRef} from "../../../hooks/useMountedRef";

const useSignUp = ({onComplete}) => {
    const [alert, setAlert] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const pending = useRef(false);
    const timer = useRef(null);
    const mounted = useMountedRef();
    useEffect(() => () => clearTimeout(timer.current), []);

    const fail = (message) => {
        setAlert({successful: false, message});
        pending.current = false;
        setIsSubmitting(false);
    };

    const submit = async ({email, password}) => {
        if (pending.current) {
            return;
        }
        pending.current = true;
        setIsSubmitting(true);
        setAlert(null);
        let succeeded;
        let error;
        try {
            [succeeded, error] = await createUserAccountWithEmail(email, password);
        } catch (failure) {
            error = failure;
        }
        if (!mounted.current) {
            return;
        }
        if (!succeeded) {
            fail(error?.code === "auth/email-already-in-use"
                ? "Email is already in use." : "Something went wrong. Please try again!");
            return;
        }

        setAlert({successful: true, message: "Sign up successful! Bringing you back to the home page."});
        timer.current = setTimeout(async () => {
            try {
                // Finish sign-out before returning to the sign-in screen.
                await signOut();
                if (mounted.current) {
                    onComplete();
                }
            } catch {
                if (mounted.current) {
                    fail("Something went wrong. Please try again!");
                }
            }
        }, 1000);
    };

    return {submit, alert, isSubmitting, dismissAlert: () => setAlert(null)};
};

export default useSignUp;

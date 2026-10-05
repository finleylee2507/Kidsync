import {useEffect, useRef, useState} from "react";
import {sendPasswordRecoveryEmail} from "../../../services/firebase/auth";
import {useMountedRef} from "../../../hooks/useMountedRef";

const usePasswordRecovery = () => {
    const [alert, setAlert] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const pending = useRef(false);
    const timer = useRef(null);
    const mounted = useMountedRef();
    useEffect(() => () => clearTimeout(timer.current), []);

    const submit = async (email, onReset) => {
        if (pending.current) {
            return;
        }
        pending.current = true;
        setIsSubmitting(true);
        clearTimeout(timer.current);
        setAlert(null);
        let succeeded = false;
        try {
            succeeded = await sendPasswordRecoveryEmail(email);
        } catch {
            succeeded = false;
        }
        pending.current = false;
        if (!mounted.current) {
            return;
        }
        setIsSubmitting(false);
        setAlert({successful: succeeded === true, message: succeeded === true
            ? "Password recovery email sent. Please check your inbox for further instructions."
            : "Hmm...Something went wrong. Please try again or contact the dev team."});
        if (succeeded === true) {
            timer.current = setTimeout(() => {
                onReset();
                setAlert(null);
            }, 3000);
        }
    };

    return {submit, alert, isSubmitting, dismissAlert: () => setAlert(null)};
};

export default usePasswordRecovery;

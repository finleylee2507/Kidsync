import React, {useEffect, useRef, useState} from "react";
import {useMediaQuery} from "@mantine/hooks";
import {useForm} from "@mantine/form";
import {Alert, Anchor, Box, Button, Container, Flex, Text, TextInput} from "@mantine/core";
import {Link} from "react-router-dom";
import {AlertCircle, CircleCheck} from "tabler-icons-react";
import {sendPasswordRecoveryEmail} from "../services/firebase/auth";
import {useMountedRef} from "../hooks/useMountedRef";
import {paths} from "../routes/paths";
import styles from "../features/auth/components/Auth.module.css";

const ResetPasswordPage = () => {
    const isMobile = useMediaQuery("(max-width:850px)");
    const mounted = useMountedRef();
    const resetTimer = useRef(null);
    const [alert, setAlert] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const form = useForm({
        initialValues: {email: ""},
        validate: {email: (value) => /^\S+@\S+$/.test(value) ? null : "Invalid email"},
    });

    // A delayed reset belongs to this screen, not the page visited next.
    useEffect(() => () => clearTimeout(resetTimer.current), []);

    const submit = async ({email}) => {
        setIsSubmitting(true);
        clearTimeout(resetTimer.current);
        setAlert(null);
        const succeeded = await sendPasswordRecoveryEmail(email);

        // A response arriving after navigation must not update the old form.
        if (!mounted.current) {
            return;
        }
        setIsSubmitting(false);
        setAlert({
            successful: succeeded,
            message: succeeded
                ? "Password recovery email sent. Please check your inbox for further instructions."
                : "Hmm...Something went wrong. Please try again or contact the dev team.",
        });

        // Keep failed input for retry; clear successful feedback and input after three seconds.
        if (succeeded) {
            resetTimer.current = setTimeout(() => {
                form.reset();
                setAlert(null);
            }, 3000);
        }
    };

    return (
        <Container fluid sx={{backgroundColor: "#EEE1C4", height: "100%", minHeight: "100vh"}}>
            <Box sx={{width: isMobile ? "90%" : "500px", margin: "auto"}}>
                <Text fz="30px" fw="700" mb="2rem" pt="3rem">Password Recovery</Text>
                <Text pt={20}>
                    It happens...🤷 But fear not! Enter the email address associated with
                    your account and we'll send you a link to reset your password.
                </Text>
                {alert && (
                    <Alert
                        title={alert.successful ? "Success" : "Error"}
                        color={alert.successful ? "green" : "red"}
                        variant="filled"
                        withCloseButton
                        onClose={() => setAlert(null)}
                        icon={alert.successful ? <CircleCheck/> : <AlertCircle/>}
                        mt={30}
                    >
                        {alert.message}
                    </Alert>
                )}
                <form onSubmit={form.onSubmit(submit)}>
                    <TextInput
                        withAsterisk
                        label="Email"
                        size="lg"
                        required
                        radius="md"
                        mt={30}
                        {...form.getInputProps("email")}
                    />
                    <Button
                        mt={30}
                        fullWidth
                        type="submit"
                        loading={isSubmitting}
                        disabled={isSubmitting}
                        classNames={{root: styles.signInButton}}
                    >
                        Continue
                    </Button>
                    <Flex justify="center">
                        <Text color="dimmed" mt={30}>Already have an account?{" "}
                            <Anchor component={Link} underline={false} to={paths.signIn}>Sign in here.</Anchor>
                        </Text>
                    </Flex>
                </form>
            </Box>
        </Container>
    );
};

export default ResetPasswordPage;

import React, {useEffect, useRef, useState} from "react";
import {useForm} from "@mantine/form";
import {useMediaQuery} from "@mantine/hooks";
import {Alert, Anchor, Box, Button, Container, Flex, PasswordInput, Text, TextInput} from "@mantine/core";
import {Link, useNavigate} from "react-router-dom";
import {AlertCircle, CircleCheck} from "tabler-icons-react";
import {createUserAccountWithEmail, signOut} from "../services/firebase/auth";
import {useMountedRef} from "../hooks/useMountedRef";
import {paths} from "../routes/paths";
import styles from "../features/auth/components/Auth.module.css";

const SignUpPage = () => {
    const navigate = useNavigate();
    const isMobile = useMediaQuery("(max-width:850px)");
    const mounted = useMountedRef();
    const completionTimer = useRef(null);
    const [alert, setAlert] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const form = useForm({
        initialValues: {email: "", password: "", passwordConfirmation: ""},
        validate: {
            email: (value) => /^\S+@\S+$/.test(value) ? null : "Invalid email",
            password: (value) => value.length < 6 ? "Password should be at least 6 characters" : null,
            passwordConfirmation: (value) => value !== form.values.password
                ? "Your password and confirmation password must match" : null,
        },
    });

    // Leaving signup cancels its delayed signout/navigation.
    useEffect(() => () => clearTimeout(completionTimer.current), []);

    const fail = (message) => {
        setAlert({successful: false, message});
        setIsSubmitting(false);
    };

    const submit = async ({email, password}) => {
        setIsSubmitting(true);
        setAlert(null);
        const [succeeded, error] = await createUserAccountWithEmail(email, password);
        // Ignore a signup result if the user has already left this screen.
        if (!mounted.current) {
            return;
        }
        // Keep the form available for retry and explain an email already in use.
        if (!succeeded) {
            fail(error?.code === "auth/email-already-in-use"
                ? "Email is already in use." : "Something went wrong. Please try again!");
            return;
        }

        setAlert({successful: true, message: "Sign up successful! Taking you to sign in."});
        completionTimer.current = setTimeout(async () => {
            try {
                await signOut();
                // Finish signout first, but don't pull the user back after they leave.
                if (mounted.current) {
                    navigate(paths.signIn);
                }
            } catch {
                // Show signout failures only on the signup screen that started it.
                if (mounted.current) {
                    fail("Something went wrong. Please try again!");
                }
            }
        }, 1000);
    };

    return (
        <Container fluid sx={{backgroundColor: "#EEE1C4", height: "100%", minHeight: "100vh"}}>
            <Box sx={{width: isMobile ? "90%" : "600px", margin: "auto"}}>
                <Text fz="30px" fw="700" mb="2rem" pt="3rem">Sign Up</Text>
                {alert && (
                    <Alert
                        title={alert.successful ? "Success" : "Error"}
                        color={alert.successful ? "green" : "red"}
                        variant="filled"
                        withCloseButton
                        onClose={() => setAlert(null)}
                        icon={alert.successful ? <CircleCheck/> : <AlertCircle/>}
                    >
                        {alert.message}
                    </Alert>
                )}
                <form onSubmit={form.onSubmit(submit)}>
                    <Box mt="3rem">
                        <TextInput
                            withAsterisk
                            label="Email"
                            size="lg"
                            radius="md"
                            required
                            placeholder="Please enter your email"
                            {...form.getInputProps("email")}
                        />
                        <PasswordInput
                            withAsterisk
                            label="Password"
                            size="lg"
                            radius="md"
                            required
                            mt={10}
                            placeholder="Please set a password"
                            {...form.getInputProps("password")}
                        />
                        <PasswordInput
                            withAsterisk
                            label="Confirm Password"
                            size="lg"
                            radius="md"
                            required
                            mt={10}
                            placeholder="Retype your password"
                            {...form.getInputProps("passwordConfirmation")}
                        />
                        <Button
                            type="submit"
                            mt={30}
                            fullWidth
                            loading={isSubmitting}
                            disabled={isSubmitting}
                            classNames={{root: styles.signInButton}}
                        >
                            Sign Up
                        </Button>
                        <Flex justify="center">
                            <Text color="dimmed" mt={30}>Already have an account?{" "}
                                <Anchor component={Link} underline={false} to={paths.signIn}>Sign in here.</Anchor>
                            </Text>
                        </Flex>
                    </Box>
                </form>
            </Box>
        </Container>
    );
};

export default SignUpPage;

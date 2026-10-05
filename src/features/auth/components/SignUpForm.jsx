import React from "react";
import {useForm} from "@mantine/form";
import {useMediaQuery} from "@mantine/hooks";
import {Alert, Anchor, Box, Button, Container, Flex, PasswordInput, Text, TextInput} from "@mantine/core";
import {Link} from "react-router-dom";
import {AlertCircle, CircleCheck} from "tabler-icons-react";
import useSignUp from "../hooks/useSignUp";
import styles from "./Auth.module.css";

const SignUpForm = ({onComplete, signInHref}) => {
    const isMobile = useMediaQuery("(max-width:850px)");
    const {submit, alert, isSubmitting, dismissAlert} = useSignUp({onComplete});
    const form = useForm({
        initialValues: {email: "", password: "", passwordConfirmation: ""},
        validate: {
            email: (value) => /^\S+@\S+$/.test(value) ? null : "Invalid email",
            password: (value) => value.length < 6 ? "Password should be at least 6 characters" : null,
            passwordConfirmation: (value) => value !== form.values.password
                ? "Your password and confirmation password must match" : null,
        },
    });

    return (
        <Container fluid sx={{backgroundColor: "#EEE1C4", height: "100%", minHeight: "100vh"}}>
            <Box sx={{width: isMobile ? "90%" : "600px", margin: "auto"}}>
                <Text fz="30px" fw="700" mb="2rem" pt="3rem">Sign Up</Text>
                {alert && <Alert title={alert.successful ? "Success" : "Error"}
                    color={alert.successful ? "green" : "red"} variant="filled" withCloseButton
                    onClose={dismissAlert} icon={alert.successful ? <CircleCheck/> : <AlertCircle/>}>
                    {alert.message}
                </Alert>}
                <form onSubmit={form.onSubmit(submit)}>
                    <Box mt="3rem">
                        <TextInput withAsterisk label="Email" size="lg" radius="md" required
                            placeholder="Please enter your email" {...form.getInputProps("email")}/>
                        <PasswordInput withAsterisk label="Password" size="lg" radius="md" required mt={10}
                            placeholder="Please set a password" {...form.getInputProps("password")}/>
                        <PasswordInput withAsterisk label="Confirm Password" size="lg" radius="md" required mt={10}
                            placeholder="Retype your password" {...form.getInputProps("passwordConfirmation")}/>
                        <Button type="submit" mt={30} fullWidth loading={isSubmitting} disabled={isSubmitting}
                            classNames={{root: styles.signInButton}}>Sign Up</Button>
                        <Flex justify="center">
                            <Text color="dimmed" mt={30}>Already have an account?{" "}
                                <Anchor component={Link} underline={false} to={signInHref}>Sign in here.</Anchor>
                            </Text>
                        </Flex>
                    </Box>
                </form>
            </Box>
        </Container>
    );
};

export default SignUpForm;

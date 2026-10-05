import React from "react";
import {useMediaQuery} from "@mantine/hooks";
import {useForm} from "@mantine/form";
import {Alert, Anchor, Box, Button, Container, Flex, Text, TextInput} from "@mantine/core";
import {Link} from "react-router-dom";
import {AlertCircle, CircleCheck} from "tabler-icons-react";
import usePasswordRecovery from "../hooks/usePasswordRecovery";
import styles from "./Auth.module.css";

const ResetPasswordForm = ({signInHref}) => {
    const isMobile = useMediaQuery("(max-width:850px)");
    const {submit, alert, isSubmitting, dismissAlert} = usePasswordRecovery();
    const form = useForm({
        initialValues: {email: ""},
        validate: {email: (value) => /^\S+@\S+$/.test(value) ? null : "Invalid email"},
    });

    return (
        <Container fluid sx={{backgroundColor: "#EEE1C4", height: "100%", minHeight: "100vh"}}>
            <Box sx={{width: isMobile ? "90%" : "500px", margin: "auto"}}>
                <Text fz="30px" fw="700" mb="2rem" pt="3rem">Password Recovery</Text>
                <Text pt={20}>
                    It happens...🤷 But fear not! Enter the email address associated with
                    your account and we'll send you a link to reset your password.
                </Text>
                {alert && <Alert title={alert.successful ? "Success" : "Error"}
                    color={alert.successful ? "green" : "red"} variant="filled" withCloseButton
                    onClose={dismissAlert} icon={alert.successful ? <CircleCheck/> : <AlertCircle/>} mt={30}>
                    {alert.message}
                </Alert>}
                <form onSubmit={form.onSubmit(({email}) => submit(email, () => form.reset()))}>
                    <TextInput withAsterisk label="Email" size="lg" required radius="md" mt={30}
                        {...form.getInputProps("email")}/>
                    <Button mt={30} fullWidth type="submit" loading={isSubmitting} disabled={isSubmitting}
                        classNames={{root: styles.signInButton}}>Continue</Button>
                    <Flex justify="center">
                        <Text color="dimmed" mt={30}>Already have an account?{" "}
                            <Anchor component={Link} underline={false} to={signInHref}>Sign in here.</Anchor>
                        </Text>
                    </Flex>
                </form>
            </Box>
        </Container>
    );
};

export default ResetPasswordForm;

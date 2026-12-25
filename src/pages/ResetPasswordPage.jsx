import React, {useState} from "react";
import {useMediaQuery} from "@mantine/hooks";
import {useForm} from "@mantine/form";
import {Alert, Anchor, Box, Button, Container, Flex, Text, TextInput, Title} from "@mantine/core";
import {Link} from "react-router-dom";
import {AlertCircle, CircleCheck} from "tabler-icons-react";
import {sendPasswordRecoveryEmail} from "../services/firebase/auth";
import {paths} from "../routes/paths";
import {isEmail} from "../utils/validation";
import styles from "../features/auth/components/Auth.module.css";

const ResetPasswordPage = () => {
    const isMobile = useMediaQuery("(max-width:850px)");
    const [alert, setAlert] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const form = useForm({
        initialValues: {email: ""},
        validate: {email: (value) => (isEmail(value) ? null : "Invalid email")},
    });

    const submit = async ({email}) => {
        setIsSubmitting(true);
        setAlert(null);
        const succeeded = await sendPasswordRecoveryEmail(email);

        setIsSubmitting(false);
        setAlert({
            successful: succeeded,
            message: succeeded
                ? "Password recovery email sent. Please check your inbox for further instructions."
                : "Something went wrong. Please try again.",
        });

        if (succeeded) {
            form.reset();
        }
    };

    return (
        <Container fluid sx={{backgroundColor: "#EEE1C4", height: "100%", minHeight: "100vh"}}>
            <Box sx={{width: isMobile ? "90%" : "500px", margin: "auto"}}>
                <Title order={1} size={28} mb="1rem" pt="3rem">Password Recovery</Title>
                <Text pt={20}>
                    Enter the email address for your account and we'll send you a link to reset your password.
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
                        <Text color="dimmed" mt={30}>Remembered your password?{" "}
                            <Anchor component={Link} underline={false} to={paths.signIn}>Sign in here.</Anchor>
                        </Text>
                    </Flex>
                </form>
            </Box>
        </Container>
    );
};

export default ResetPasswordPage;

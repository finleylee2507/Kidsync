import React from "react";
import {Anchor, Avatar, Button, Container, Divider, Flex, PasswordInput, Text, TextInput, Title} from "@mantine/core";
import {useForm} from "@mantine/form";
import {FcGoogle} from "react-icons/fc";
import {Link} from "react-router-dom";
import styles from "./Auth.module.css";

// The sign-in column: email/password form, Google button and links.
// `notices` renders between the divider and the inputs.
const SignInForm = ({notices, pendingSignIn, isBusy, onEmailSignIn, onGoogleSignIn, signUpHref, resetHref}) => {
    const form = useForm({
        initialValues: {
            email: "",
            password: "",
        },
        validate: {
            email: (value) => (/^\S+@\S+$/.test(value) ? null : "Invalid email"),
        },
    });

    return (
        <form onSubmit={form.onSubmit(onEmailSignIn)}>
            <Container size="600px">
                <Title className={styles.title}>Sign In</Title>
                <Divider
                    color="gray"
                    mt={30}
                    label="Sign in using a Kidsync account"
                    labelPosition="center"
                    classNames={{
                        label: styles.dividerLabel,
                    }}
                ></Divider>
                {notices}
                <TextInput
                    withAsterisk
                    label="Email"
                    {...form.getInputProps("email")}
                    size="lg"
                    required
                    radius="md"
                    mt={30}
                />
                <PasswordInput
                    withAsterisk
                    label="Password"
                    {...form.getInputProps("password")}
                    size="lg"
                    required
                    radius="md"
                    mt={10}
                />
                <Button
                    mt={30}
                    fullWidth
                    classNames={{root: styles.signInButton}}
                    type="submit"
                    disabled={isBusy}
                    loading={pendingSignIn === "email"}
                >
                    Sign In
                </Button>

                <Text mt={10}>
                    <Anchor underline={false} color="dimmed" component={Link} to={resetHref}>
                        Forgot password?
                    </Anchor>
                </Text>

                <Divider
                    color="gray"
                    mt={30}
                    label="Or sign in using"
                    labelPosition="center"
                    classNames={{
                        label: styles.dividerLabel,
                    }}
                ></Divider>
                <Flex justify="center">
                    <Avatar
                        component="button"
                        type="button"
                        aria-label="Sign in with Google"
                        disabled={isBusy}
                        radius={30}
                        size="lg"
                        mt={10}
                        onClick={onGoogleSignIn}
                        classNames={{root: styles.providerIcon}}
                        sx={{"&:disabled": {cursor: "default", opacity: 0.6}}}
                    >
                        <FcGoogle aria-hidden="true"/>
                    </Avatar>
                </Flex>
                <Flex justify="center">
                    <Text color="dimmed" mt={30}>
                        Need an account?{" "}
                        <Anchor underline={false} component={Link} to={signUpHref}>
                            Sign up here.
                        </Anchor>
                    </Text>
                </Flex>
            </Container>
        </form>
    );
};

export default SignInForm;

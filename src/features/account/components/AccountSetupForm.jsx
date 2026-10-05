import React from "react";
import {Button, Container, FileInput, Group, Input, Text, TextInput} from "@mantine/core";
import InputMask from "react-input-mask";
import useAccountSetupDraft from "../hooks/useAccountSetupDraft";
import useCreateProfile from "../hooks/useCreateProfile";
import styles from "./AccountSetupForm.module.css";

const AccountSetupForm = ({user, allUsers, onSaved}) => {
    const form = useAccountSetupDraft({user, allUsers});
    const {createProfile, isSubmitting} = useCreateProfile({user, onSaved});

    return (
        <Container fluid sx={{backgroundColor: "#E7E5F4", height: "100%", minHeight: "100vh"}}>
            <Text fz="30px" fw="700" mb="2rem" pt="6rem" ta="center">
                Welcome to Kidsync ! 👋 Let's set up your account:
            </Text>
            <div className={styles.userDetailsFormContainer}>
                <Text fz="23px" fw="600" mb="2rem" pt="3rem">Enter account details:</Text>
                <form onSubmit={form.onSubmit(createProfile)}>
                    <TextInput withAsterisk label="First Name" size="lg" radius="md" required
                        {...form.getInputProps("firstName")}/>
                    <TextInput label="Last Name" size="lg" radius="md" {...form.getInputProps("lastName")}/>
                    <TextInput withAsterisk label="Email" placeholder="your@email.com" size="lg" radius="md"
                        required disabled {...form.getInputProps("email")}/>
                    <Input.Wrapper id="user-details-phone-number" label="Phone Number" size="lg"
                        error={form.errors.phoneNumber} withAsterisk>
                        <Input id="user-details-phone-number" component={InputMask} mask="+1 (999) 999-9999"
                            size="lg" radius="md" {...form.getInputProps("phoneNumber")}/>
                    </Input.Wrapper>
                    <FileInput label="Profile Picture" accept="image/png,image/jpeg" size="lg" radius="md"
                        {...form.getInputProps("profilePic")}/>
                    <Text fz="sm" c="#6147FF">
                        Note: If no profile picture is uploaded, your profile picture with
                        your authentication provider (Google, Microsoft, etc.) will be used.
                    </Text>
                    <Group position="right" mt="md">
                        <Button type="submit" name="nextButton" classNames={{root: styles.confirmButton}}
                            loading={isSubmitting} disabled={isSubmitting}>Create Account</Button>
                    </Group>
                </form>
            </div>
        </Container>
    );
};

export default AccountSetupForm;

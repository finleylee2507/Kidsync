import React from "react";
import {Button, Container, FileInput, Group, Input, Text, TextInput, Title} from "@mantine/core";
import {useForm} from "@mantine/form";
import InputMask from "react-input-mask";
import {useSession} from "../hooks/useSession";
import {useProfileSave} from "../features/account/hooks/useProfileSave";
import {splitDisplayName} from "../features/account/model/profileName";
import {requiredPhone} from "../utils/validation";
import styles from "./AccountSetupPage.module.css";

const AccountSetupPage = () => {
    const {user, profile} = useSession();
    const {save, isSaving} = useProfileSave({
        userId: user.uid,
        // Fall back to the Google profile picture, if there is one.
        currentPicture: user.photoURL || "N/A",
        messages: {
            saved: "Welcome to Kidsync!",
            uploadFailed: user.photoURL
                ? "Profile created using your sign-in picture because the new picture couldn't be uploaded."
                : "Profile created without a picture because the picture couldn't be uploaded.",
        },
    });

    // Google sign-ins already have a name; email sign-ups start blank.
    const {firstName, lastName} = splitDisplayName(profile.displayName);
    const form = useForm({
        initialValues: {firstName, lastName, email: profile.email, phoneNumber: "", profilePic: null},
        validate: {phoneNumber: requiredPhone},
    });

    return (
        <Container fluid sx={{backgroundColor: "#E7E5F4", height: "100%", minHeight: "100vh"}}>
            <Title order={1} size={28} color="brand" mb={24} pt="4rem" ta="center">
                Welcome to Kidsync! Let's set up your profile.
            </Title>
            <div className={styles.userDetailsFormContainer}>
                <form onSubmit={form.onSubmit(save)}>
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
                    <Text fz="sm" c="dimmed">
                        Optional. If you signed in with Google, we'll use your Google photo.
                    </Text>
                    <Group position="right" pb="xl">
                        <Button type="submit" name="nextButton" loading={isSaving} disabled={isSaving}>
                            Save and continue
                        </Button>
                    </Group>
                </form>
            </div>
        </Container>
    );
};

export default AccountSetupPage;

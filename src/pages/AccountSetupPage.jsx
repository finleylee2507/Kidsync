import React, {useId, useState} from "react";
import {Button, Container, FileInput, Group, Input, Text, TextInput, Title} from "@mantine/core";
import {useForm} from "@mantine/form";
import InputMask from "react-input-mask";
import {useNavigate} from "react-router-dom";
import {toast} from "react-toastify";
import {useSession} from "../hooks/useSession";
import {useMountedRef} from "../hooks/useMountedRef";
import {splitDisplayName} from "../features/account/model/profileName";
import {toUserUpdate, uploadProfilePicture} from "../features/account/model/profileSave";
import {updateUser} from "../services/firebase/accounts";
import {requiredPhone} from "../utils/validation";
import {finishSavingToast, showSavingToast} from "../utils/savingToast";
import {paths} from "../routes/paths";
import styles from "./AccountSetupPage.module.css";

const AccountSetupPage = () => {
    const {user, profile} = useSession();
    const navigate = useNavigate();
    const mounted = useMountedRef();
    const toastId = useId();
    const [isSubmitting, setIsSubmitting] = useState(false);
    // Google sign-ins already have a name; email sign-ups start blank.
    const {firstName, lastName} = splitDisplayName(profile.displayName);
    const form = useForm({
        initialValues: {firstName, lastName, email: profile.email, phoneNumber: "", profilePic: null},
        validate: {phoneNumber: requiredPhone},
    });

    const createProfile = async (values) => {
        setIsSubmitting(true);
        showSavingToast(toastId, "Saving profile...");

        // Fall back to the Google profile picture, if there is one.
        const providerPicture = user.photoURL || "N/A";
        const {picture, uploadFailed} = await uploadProfilePicture(values.profilePic, providerPicture, user.uid);

        // The user left while the picture was uploading, so don't save.
        if (!mounted.current) {
            toast.dismiss(toastId);
            return;
        }

        const saved = await updateUser(toUserUpdate(values, picture), user.uid);
        setIsSubmitting(false);

        if (!saved) {
            finishSavingToast(toastId, "Something went wrong. Please try again.",
                toast.TYPE.ERROR);
            return;
        }

        if (uploadFailed && user.photoURL) {
            finishSavingToast(toastId,
                "Profile created using your sign-in picture because the new picture couldn't be uploaded.",
                toast.TYPE.WARNING);
        } else if (uploadFailed) {
            finishSavingToast(toastId, "Profile created without a picture because the picture couldn't be uploaded.",
                toast.TYPE.WARNING);
        } else {
            finishSavingToast(toastId, "Welcome to Kidsync!", toast.TYPE.SUCCESS);
        }

        // Don't navigate if the user has already moved to another page.
        if (mounted.current) {
            navigate(paths.home);
        }
    };

    return (
        <Container fluid sx={{backgroundColor: "#E7E5F4", height: "100%", minHeight: "100vh"}}>
            <Title order={1} size={28} color="brand" mb={24} pt="4rem" ta="center">
                Welcome to Kidsync! Let's set up your profile.
            </Title>
            <div className={styles.userDetailsFormContainer}>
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
                    <Text fz="sm" c="dimmed">
                        Optional. If you signed in with Google, we'll use your Google photo.
                    </Text>
                    <Group position="right" pb="xl">
                        <Button type="submit" name="nextButton" loading={isSubmitting} disabled={isSubmitting}>
                            Save and continue
                        </Button>
                    </Group>
                </form>
            </div>
        </Container>
    );
};

export default AccountSetupPage;

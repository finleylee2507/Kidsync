import React, {useId, useState} from "react";
import {Button, Container, FileInput, Group, Input, Text, TextInput} from "@mantine/core";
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
        showSavingToast(toastId, "We're creating your profile... Please wait.");

        // Fall back to the Google profile picture, if there is one.
        const providerPicture = user.photoURL || "N/A";
        const {picture, uploadFailed} = await uploadProfilePicture(values.profilePic, providerPicture);

        // The user left while the picture was uploading, so don't save.
        if (!mounted.current) {
            toast.dismiss(toastId);
            return;
        }

        const saved = await updateUser(toUserUpdate(values, picture), user.uid);
        setIsSubmitting(false);

        if (!saved) {
            finishSavingToast(toastId, "Hmm... Something went wrong. 😢 Please try again or contact the dev team!",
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
            finishSavingToast(toastId, "Successfully created profile! Welcome to Kidsync! 😊", toast.TYPE.SUCCESS);
        }

        // Don't navigate if the user has already moved to another page.
        if (mounted.current) {
            navigate(paths.home);
        }
    };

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

export default AccountSetupPage;

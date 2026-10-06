import React, {useId, useState} from "react";
import {Button, Container, FileInput, Group, Input, Text, TextInput} from "@mantine/core";
import {useForm} from "@mantine/form";
import InputMask from "react-input-mask";
import {useNavigate} from "react-router-dom";
import {toast} from "react-toastify";
import {useSession} from "../hooks/useSession";
import {useMountedRef} from "../hooks/useMountedRef";
import {joinDisplayName, splitDisplayName} from "../features/account/model/profileName";
import {updateUser} from "../services/firebase/accounts";
import {uploadFile} from "../services/firebase/storage";
import {paths} from "../routes/paths";
import styles from "./AccountSetupPage.module.css";

const PICTURE_TYPES = ["image/gif", "image/jpeg", "image/png"];

const uploadProfilePicture = async (picture, providerPicture) => {
    if (!picture || !PICTURE_TYPES.includes(picture.type)) {
        return {picture: providerPicture || "N/A"};
    }

    const [uploaded, link] = await uploadFile(picture, "user-profile-pictures");
    if (uploaded) {
        return {picture: link};
    }

    return {
        picture: providerPicture || "N/A",
        warningMessage: providerPicture
            ? "Profile created using your sign-in picture because the new picture couldn't be uploaded."
            : "Profile created without a picture because the picture couldn't be uploaded.",
    };
};

const AccountSetupForm = ({user, profile}) => {
    const navigate = useNavigate();
    const mounted = useMountedRef();
    const toastId = useId();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const name = profile.isThirdParty ? splitDisplayName(user.displayName) : {firstName: "", lastName: ""};
    const form = useForm({
        initialValues: {...name, email: user.email, phoneNumber: "", profilePic: null},
        validate: {
            email: (value) => /^\S+@\S+$/.test(value) ? null : "Invalid email",
            phoneNumber: (value) => {
                if (!value) {
                    return "Please enter a phone number";
                }
                return /^\+1 \(\d{3}\) \d{3}-\d{4}$/.test(value) ? null : "Invalid phone number";
            },
        },
    });

    const createProfile = async (values) => {
        setIsSubmitting(true);
        const loadingMessage = "We're creating your profile... Please wait.";
        if (toast.isActive(toastId)) {
            toast.update(toastId, {
                render: loadingMessage, type: toast.TYPE.DEFAULT, isLoading: true,
                autoClose: false, closeButton: false, closeOnClick: false,
            });
        } else {
            toast.loading(loadingMessage, {toastId});
        }

        const {picture, warningMessage} = await uploadProfilePicture(values.profilePic, user.photoURL);

        // Leaving during upload cancels the profile write that has not started yet.
        if (!mounted.current) {
            toast.dismiss(toastId);
            return;
        }
        const succeeded = await updateUser({
            displayName: joinDisplayName(values.firstName, values.lastName),
            email: values.email,
            phoneNumber: values.phoneNumber.replace(/[+\s()-]/g, ""),
            displayedPhoneNumber: values.phoneNumber,
            isProfileCompleted: true,
            profilePic: picture,
        }, user.uid);

        setIsSubmitting(false);

        let message = "Hmm... Something went wrong. 😢 Please try again or contact the dev team!";
        let type = toast.TYPE.ERROR;
        if (succeeded) {
            message = warningMessage || "Successfully created profile! Welcome to Kidsync! 😊";
            type = warningMessage ? toast.TYPE.WARNING : toast.TYPE.SUCCESS;
        }

        toast.update(toastId, {
            render: message,
            type,
            isLoading: false,
            autoClose: 2000,
            closeButton: true,
            closeOnClick: true,
        });

        // A background save must not pull the user away from their new page.
        if (succeeded && mounted.current) {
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

const AccountSetupPage = () => {
    const {user, profile} = useSession();
    return <AccountSetupForm key={user.uid} user={user} profile={profile}/>;
};

export default AccountSetupPage;

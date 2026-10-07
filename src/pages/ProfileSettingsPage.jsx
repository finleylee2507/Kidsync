import React, {useId, useRef, useState} from "react";
import {ActionIcon, Avatar, Box, Button, Container, FileInput, Group, Input, Text, TextInput} from "@mantine/core";
import {useForm} from "@mantine/form";
import {useMediaQuery} from "@mantine/hooks";
import {PhotoEdit} from "tabler-icons-react";
import InputMask from "react-input-mask";
import {useNavigate} from "react-router-dom";
import {toast} from "react-toastify";
import {useSession} from "../hooks/useSession";
import {useMountedRef} from "../hooks/useMountedRef";
import {useObjectUrls} from "../hooks/useObjectUrls";
import {splitDisplayName} from "../features/account/model/profileName";
import {toUserUpdate, uploadProfilePicture} from "../features/account/model/profileSave";
import {updateUser} from "../services/firebase/accounts";
import {requiredPhone} from "../utils/validation";
import {finishSavingToast, showSavingToast} from "../utils/savingToast";
import {paths} from "../routes/paths";
import styles from "./ProfileSettingsPage.module.css";

const ProfileSettingsPage = () => {
    const {user, profile} = useSession();
    const navigate = useNavigate();
    const mounted = useMountedRef();
    const fileInputRef = useRef(null);
    const toastId = useId();
    const [isSaving, setIsSaving] = useState(false);
    const isMobile = useMediaQuery("(max-width:850px)");
    const {firstName, lastName} = splitDisplayName(profile.displayName);
    const form = useForm({
        initialValues: {
            firstName,
            lastName,
            email: profile.email,
            phoneNumber: profile.displayedPhoneNumber,
            profilePic: null,
        },
        validate: {phoneNumber: requiredPhone},
    });
    const previews = useObjectUrls({profilePic: form.values.profilePic});

    const saveProfile = async (values) => {
        setIsSaving(true);
        showSavingToast(toastId, "We're editing your profile... Please wait.");

        const {picture, uploadFailed} = await uploadProfilePicture(values.profilePic, profile.profilePic);

        // The user left while the picture was uploading, so don't save.
        if (!mounted.current) {
            toast.dismiss(toastId);
            return;
        }

        const saved = await updateUser(toUserUpdate(values, picture), user.uid);
        setIsSaving(false);

        if (!saved) {
            finishSavingToast(toastId, "Hmm... Something went wrong. 😢 Please try again or contact the dev team!",
                toast.TYPE.ERROR);
            return;
        }

        if (uploadFailed) {
            finishSavingToast(toastId, "Profile updated, but the new picture couldn't be uploaded.",
                toast.TYPE.WARNING);
        } else {
            finishSavingToast(toastId, "Successfully updated profile!", toast.TYPE.SUCCESS);
        }

        // Don't navigate if the user has already moved to another page.
        if (mounted.current) {
            navigate(paths.home);
        }
    };

    return (
        <Container fluid sx={{backgroundColor: "#E7E5F4", height: "100%", minHeight: "100vh"}}>
            <Box sx={{width: isMobile ? "90%" : "600px", margin: "auto"}}>
                <Text fz="30px" fw="700" mb="2rem" pt="3rem">Edit Profile</Text>

                <form onSubmit={form.onSubmit(saveProfile)}>
                    <Box sx={{position: "relative", display: "flex", width: "150px", margin: "auto"}}>
                        <Avatar src={previews.profilePic || profile.profilePic} size={150} radius={100}/>
                        <ActionIcon
                            sx={{position: "absolute", left: "70%", top: "70%"}}
                            variant="filled"
                            color="violet"
                            radius={30}
                            title="edit profile picture"
                            onClick={() => fileInputRef.current.click()}
                        >
                            <PhotoEdit color="white"/>
                        </ActionIcon>
                    </Box>

                    <Box mt="3rem">
                        <TextInput
                            withAsterisk
                            label="First Name"
                            size="lg"
                            radius="md"
                            {...form.getInputProps("firstName")}
                            required
                        />
                        <TextInput
                            label="Last Name"
                            size="lg"
                            radius="md"
                            {...form.getInputProps("lastName")}
                        />
                        <TextInput
                            withAsterisk
                            label="Email"
                            placeholder="your@email.com"
                            size="lg"
                            radius="md"
                            {...form.getInputProps("email")}
                            required
                            disabled
                        />
                        <Input.Wrapper
                            id="profile-settings-phone-number"
                            label="Phone Number"
                            size="lg"
                            withAsterisk
                            error={form.errors.phoneNumber}
                        >
                            <Input
                                id="profile-settings-phone-number"
                                component={InputMask}
                                mask="+1 (999) 999-9999"
                                size="lg"
                                radius="md"
                                {...form.getInputProps("phoneNumber")}
                            />
                        </Input.Wrapper>
                        <FileInput
                            {...form.getInputProps("profilePic")}
                            sx={{display: "none"}}
                            accept="image/png,image/jpeg"
                            ref={fileInputRef}
                        />
                    </Box>

                    <Group position="left" mt="md" pb="md">
                        <Button
                            type="submit"
                            name="saveButton"
                            classNames={{root: styles.saveButton}}
                            loading={isSaving}
                            disabled={isSaving}
                        >
                            Save
                        </Button>
                        <Button
                            name="cancelButton"
                            variant="outline"
                            classNames={{root: styles.cancelButton}}
                            onClick={() => navigate(paths.home)}
                        >
                            Cancel
                        </Button>
                    </Group>
                </form>
            </Box>
        </Container>
    );
};

export default ProfileSettingsPage;

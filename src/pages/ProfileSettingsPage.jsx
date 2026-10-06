import React, {useId, useRef, useState} from "react";
import {ActionIcon, Avatar, Box, Button, Container, FileInput, Group, Input, Text, TextInput} from "@mantine/core";
import {useMediaQuery} from "@mantine/hooks";
import {PhotoEdit} from "tabler-icons-react";
import InputMask from "react-input-mask";
import {useNavigate} from "react-router-dom";
import {toast} from "react-toastify";
import {useSession} from "../hooks/useSession";
import {useMountedRef} from "../hooks/useMountedRef";
import {useObjectUrls} from "../hooks/useObjectUrls";
import useProfileDraft from "../features/account/hooks/useProfileDraft";
import {joinDisplayName} from "../features/account/model/profileName";
import {updateUser} from "../services/firebase/accounts";
import {uploadFile} from "../services/firebase/storage";
import {paths} from "../routes/paths";
import styles from "./ProfileSettingsPage.module.css";

const PICTURE_TYPES = ["image/gif", "image/jpeg", "image/png"];

// Keep the saved picture if no replacement was selected or its upload fails.
const uploadProfilePicture = async (picture, currentPicture) => {
    if (!picture || !PICTURE_TYPES.includes(picture.type)) {
        return currentPicture;
    }

    try {
        const [uploaded, link] = await uploadFile(picture, "user-profile-pictures");
        if (uploaded) {
            return link;
        }
    } catch {
        // A rejected upload uses the same fallback as a failed upload.
    }

    toast.error("Error during profile picture upload.⚠️Proceeding without failing.");
    return currentPicture;
};

const ProfileSettingsForm = ({userId, profile}) => {
    const navigate = useNavigate();
    const mounted = useMountedRef();
    const fileInputRef = useRef(null);
    const toastId = useId();
    const [isSaving, setIsSaving] = useState(false);
    const isMobile = useMediaQuery("(max-width:850px)");
    const form = useProfileDraft(profile);
    const previews = useObjectUrls({profilePic: form.values.profilePic});

    const saveProfile = async (values) => {
        setIsSaving(true);

        const savingMessage = "We're editing your profile... Please wait.";

        // Replace the previous attempt's result instead of stacking conflicting toasts.
        if (toast.isActive(toastId)) {
            toast.update(toastId, {
                render: savingMessage,
                type: toast.TYPE.DEFAULT,
                isLoading: true,
                autoClose: false,
                closeButton: false,
                closeOnClick: false,
            });
        } else {
            toast.loading(savingMessage, {toastId});
        }
        const profilePic = await uploadProfilePicture(values.profilePic, profile.profilePic);
        // Leaving during upload cancels the profile write that has not started yet.
        if (!mounted.current) {
            toast.dismiss(toastId);
            return;
        }

        const saved = await updateUser({
            displayName: joinDisplayName(values.firstName, values.lastName),
            email: values.email,
            phoneNumber: values.phoneNumber.replace(/[+\s()-]/g, ""),
            isProfileCompleted: true,
            profilePic,
            displayedPhoneNumber: values.phoneNumber,
        }, userId);

        // The write may finish after navigation has removed this form.
        if (mounted.current) {
            setIsSaving(false);
        }

        toast.update(toastId, {
            render: saved
                ? "Successfully updated profile!"
                : "Hmm... Something went wrong. 😢 Please try again or contact the dev team!",
            type: saved ? toast.TYPE.SUCCESS : toast.TYPE.ERROR,
            isLoading: false,
            autoClose: 2000,
            closeButton: true,
            closeOnClick: true,
        });

        // A background save must not pull the user away from their new page.
        if (saved && mounted.current) {
            navigate(paths.home);
        }
    };

    return (
        <Container fluid sx={{backgroundColor: "#E7E5F4", height: "100%", minHeight: "calc(100vh - 0px)"}}>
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
                        {/* A one-word name does not need a last name. */}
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

const ProfileSettingsPage = () => {
    const {user, profile} = useSession();

    // A different account gets a fresh form, including any selected picture.
    return <ProfileSettingsForm key={user.uid} userId={user.uid} profile={profile}/>;
};

export default ProfileSettingsPage;

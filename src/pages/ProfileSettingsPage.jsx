import React, {useId, useRef, useState} from "react";
import {ActionIcon, Avatar, Box, Button, FileInput, Group, Input, Stack, TextInput, Title} from "@mantine/core";
import {useForm} from "@mantine/form";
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

const ProfileSettingsPage = () => {
    const {user, profile} = useSession();
    const navigate = useNavigate();
    const mounted = useMountedRef();
    const fileInputRef = useRef(null);
    const toastId = useId();
    const [isSaving, setIsSaving] = useState(false);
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
        showSavingToast(toastId, "Saving profile...");

        const {picture, uploadFailed} = await uploadProfilePicture(values.profilePic, profile.profilePic, user.uid);

        // The user left while the picture was uploading, so don't save.
        if (!mounted.current) {
            toast.dismiss(toastId);
            return;
        }

        const saved = await updateUser(toUserUpdate(values, picture), user.uid);
        setIsSaving(false);

        if (!saved) {
            finishSavingToast(toastId, "Something went wrong. Please try again.",
                toast.TYPE.ERROR);
            return;
        }

        if (uploadFailed) {
            finishSavingToast(toastId, "Profile updated, but the new picture couldn't be uploaded.",
                toast.TYPE.WARNING);
        } else {
            finishSavingToast(toastId, "Profile saved", toast.TYPE.SUCCESS);
        }

        // Don't navigate if the user has already moved to another page.
        if (mounted.current) {
            navigate(paths.home);
        }
    };

    return (
        <Box maw={600} mx="auto">
            <Title order={1} size={28} color="brand" mb={24}>Edit Profile</Title>

            <form onSubmit={form.onSubmit(saveProfile)}>
                <Box sx={{position: "relative", display: "flex", width: "150px", margin: "auto"}}>
                    <Avatar src={previews.profilePic || profile.profilePic} size={150} radius={100}/>
                    <ActionIcon
                        sx={{position: "absolute", left: "70%", top: "70%"}}
                        variant="filled"
                        radius={30}
                        color="brand"
                        title="Edit profile picture"
                        onClick={() => fileInputRef.current.click()}
                    >
                        <PhotoEdit color="white"/>
                    </ActionIcon>
                </Box>

                <Stack mt="xl" spacing={20}>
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
                </Stack>

                <Group position="left" mt="md" pb="md">
                    <Button
                        type="submit"
                        name="saveButton"
                        loading={isSaving}
                        disabled={isSaving}
                    >
                        Save
                    </Button>
                    <Button
                        name="cancelButton"
                        variant="outline"
                        onClick={() => navigate(paths.home)}
                    >
                        Cancel
                    </Button>
                </Group>
            </form>
        </Box>
    );
};

export default ProfileSettingsPage;

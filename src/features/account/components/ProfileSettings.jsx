import React, {useRef} from "react";
import {ActionIcon, Avatar, Box, Button, Container, FileInput, Group, Input, Text, TextInput} from "@mantine/core";
import {PhotoEdit} from "tabler-icons-react";
import InputMask from "react-input-mask";
import {useMediaQuery} from "@mantine/hooks";
import {useObjectUrls} from "../../../hooks/useObjectUrls";
import styles from "./ProfileSettings.module.css";
import useProfileDraft from "../hooks/useProfileDraft";
import useSaveProfile from "../hooks/useSaveProfile";

// Edit-profile page. Draft state lives in useProfileDraft, saving in useSaveProfile.
const ProfileSettings = ({user, allUsers, onSaved}) => {
    const fileInputRef = useRef(null);
    const isMobile = useMediaQuery("(max-width:850px)");

    const {form, savedRecord} = useProfileDraft({user, allUsers});
    const {isSubmitting, saveProfile} = useSaveProfile({user, onSaved});

    const previews = useObjectUrls({profilePic: form.values.profilePic});
    const avatarSrc = previews.profilePic || savedRecord?.profilePic;

    return (
        <Container
            fluid
            sx={{
                backgroundColor: "#E7E5F4",
                height: "100%",
                minHeight: "calc(100vh - 0px)",
            }}
        >
            <Box
                sx={{
                    width: isMobile ? "90%" : "600px",
                    margin: "auto",
                }}
            >
                <Text fz="30px" fw="700" mb="2rem" pt="3rem">
                    Edit Profile
                </Text>

                {/*  edit form */}
                <form onSubmit={form.onSubmit((values) => saveProfile(values, savedRecord))}>
                    {/* Profile image */}
                    <Box
                        sx={{
                            display: "flex",
                            position: "relative",
                            width: "150px",
                            margin: "auto",
                        }}
                    >
                        <Avatar src={avatarSrc} size={150} radius={100}/>
                        <ActionIcon
                            sx={{
                                position: "absolute",
                                left: "70%",
                                top: "70%",
                            }}
                            variant="filled"
                            color="violet"
                            radius={30}
                            title="edit profile picture"
                            onClick={() => {
                                fileInputRef.current.click();
                            }}
                        >
                            <PhotoEdit color={"white"}/>
                        </ActionIcon>
                    </Box>

                    {/*Input fields*/}
                    <Box mt="3rem">
                        <TextInput
                            withAsterisk
                            label="First Name"
                            size="lg"
                            radius="md"
                            {...form.getInputProps("firstName")}
                            required
                        />

                        {/* Optional: some people have a one-word name. */}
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

                        {/*    hidden file input*/}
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
                            classNames={{
                                root: styles.saveButton,
                            }}
                            loading={isSubmitting}
                            disabled={isSubmitting}
                        >
                            Save
                        </Button>
                        <Button
                            name="cancelButton"
                            variant="outline"
                            classNames={{
                                root: styles.cancelButton,
                            }}
                            onClick={onSaved}
                        >
                            Cancel
                        </Button>
                    </Group>
                </form>
            </Box>
        </Container>
    );
};

export default ProfileSettings;

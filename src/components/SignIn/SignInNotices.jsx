import React from "react";
import {Alert, Button, Text} from "@mantine/core";
import {AlertCircle} from "tabler-icons-react";

const SignInNotices = ({signIn}) => {
    return (
        <>
            {signIn.hasDataError && (
                <Alert
                    title="Error"
                    color="red"
                    variant="filled"
                    radius="md"
                    mt={30}
                    icon={<AlertCircle/>}
                >
                    We couldn't load your account details. Please refresh the page and try again.
                </Alert>
            )}
            {signIn.alertMessage && (
                <Alert
                    title="Error"
                    color="red"
                    variant="filled"
                    radius="md"
                    mt={30}
                    icon={<AlertCircle/>}
                    withCloseButton
                    onClose={signIn.dismissAlert}
                >
                    {signIn.alertMessage}
                </Alert>
            )}
            {signIn.providerNotice && (
                <Alert
                    title="Notice"
                    color="yellow"
                    radius="md"
                    mt={30}
                    icon={<AlertCircle/>}
                >
                    {signIn.providerNotice}
                    <Button
                        mt={10}
                        display="block"
                        color="yellow"
                        variant="light"
                        onClick={signIn.continueToKidsync}
                    >
                        Continue to Kidsync
                    </Button>
                </Alert>
            )}
            {signIn.statusMessage && (
                <Text role="status" color="dimmed" mt={30}>
                    {signIn.statusMessage}
                </Text>
            )}
        </>
    );
};

export default SignInNotices;

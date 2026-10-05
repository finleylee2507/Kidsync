import React from "react";
import {Alert, Button, Text} from "@mantine/core";
import {AlertCircle} from "tabler-icons-react";

const DATA_ERROR_MESSAGE =
    "We couldn't load your account details. Please refresh the page and try again.";

// Read errors, sign-in/setup errors, the provider notice and pending status.
const SignInNotices = ({
    hasDataError,
    alertMessage,
    onDismissAlert,
    providerNotice,
    onContinue,
    statusMessage,
}) => {
    return (
        <>
            {hasDataError && (
                <Alert
                    title="Error"
                    color="red"
                    variant="filled"
                    radius="md"
                    mt={30}
                    icon={<AlertCircle/>}
                >
                    {DATA_ERROR_MESSAGE}
                </Alert>
            )}
            {alertMessage && (
                <Alert
                    title="Error"
                    color="red"
                    variant="filled"
                    radius="md"
                    mt={30}
                    icon={<AlertCircle/>}
                    withCloseButton
                    onClose={onDismissAlert}
                >
                    {alertMessage}
                </Alert>
            )}
            {providerNotice && (
                <Alert
                    title="Notice"
                    color="yellow"
                    radius="md"
                    mt={30}
                    icon={<AlertCircle/>}
                >
                    {providerNotice}
                    <Button
                        mt={10}
                        display="block"
                        color="yellow"
                        variant="light"
                        onClick={onContinue}
                    >
                        Continue to Kidsync
                    </Button>
                </Alert>
            )}
            {statusMessage && (
                <Text role="status" color="dimmed" mt={30}>
                    {statusMessage}
                </Text>
            )}
        </>
    );
};

export default SignInNotices;

import React from "react";
import {Anchor, Text} from "@mantine/core";
import {isStoredFile} from "../../../model/profileForm";

// When editing, links to the saved file until a new one is picked.
const RecentUpload = ({storedFile, hasNewFile}) => {
    if (hasNewFile || !isStoredFile(storedFile)) {
        return null;
    }

    return (
        <Text c="green">
            Recent upload:
            <Anchor href={storedFile.fileLink} target="_blank" ml="10px">
                {storedFile.fileName}
            </Anchor>
        </Text>
    );
};

export default RecentUpload;

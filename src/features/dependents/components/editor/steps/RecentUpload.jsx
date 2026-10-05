import React from "react";
import {Anchor, Text} from "@mantine/core";
import {isStoredFile} from "../../../model/profileForm";

// Edit mode: link to the file saved earlier, shown until the user picks a replacement.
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

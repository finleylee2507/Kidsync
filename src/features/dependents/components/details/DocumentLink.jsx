import React from "react";
import {Anchor, Text} from "@mantine/core";
import {isUploadedFile} from "./detailFormatting";

// Opens an uploaded file in a new tab, or flags a missing upload.
const DocumentLink = ({file}) => {
    if (!isUploadedFile(file)) {
        return <Text c="red"> Not uploaded</Text>;
    }

    return (
        <Anchor href={file.fileLink} target="_blank">
            {file.fileName}
        </Anchor>
    );
};

export default DocumentLink;

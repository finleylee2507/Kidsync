import {useEffect, useState} from "react";

// Preview URLs for picked files, e.g. {profilePic: file} -> {profilePic: "blob:..."}.
// Old URLs are revoked when the files change.
export const useObjectUrls = (namedFiles) => {
    const [urls, setUrls] = useState({});
    const names = Object.keys(namedFiles);
    const files = names.map((name) => namedFiles[name]);

    useEffect(() => {
        const created = {};

        names.forEach((name, index) => {
            if (files[index]) {
                created[name] = URL.createObjectURL(files[index]);
            }
        });

        setUrls(created);

        return () => {
            Object.values(created).forEach((url) => {
                URL.revokeObjectURL(url);
            });
        };
    }, files);

    return urls;
};

import {useEffect, useState} from "react";

// Temporary preview links for picked files. Links are revoked when the files change or the
// component unmounts, so previews do not leak browser memory.
// Callers must pass the same keys on every render (the values may be null).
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

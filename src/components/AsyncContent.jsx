import React from "react";
import LoadingState from "./LoadingState";
import ErrorState from "./ErrorState";

const AsyncContent = ({loading, error, children}) => {
    if (error) {
        return <ErrorState/>;
    }
    if (loading) {
        return <LoadingState/>;
    }

    return children;
};

export default AsyncContent;

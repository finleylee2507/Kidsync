import React from "react";
import LoadingState from "./LoadingState";

const AsyncContent = ({loading, children}) => {
    if (loading) {
        return <LoadingState/>;
    }

    return children;
};

export default AsyncContent;

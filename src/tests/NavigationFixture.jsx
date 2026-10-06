import React, {useState} from "react";
import {Navigate} from "react-router-dom";

// Mirror the route owner's declarative navigation, including initially-ready sessions.
export const NavigationFixture = ({renderPage}) => {
    const [destination, setDestination] = useState(null);

    return destination ? <Navigate to={destination}/> : renderPage(setDestination);
};

import React from "react";
import {Box, Container} from "@mantine/core";
import {Outlet} from "react-router-dom";
import DemoBar from "./DemoBar";
import Navbar from "./Navbar";

const AppLayout = () => (
    <>
        <DemoBar/>
        <Navbar/>
        <Box component="main" sx={{backgroundColor: "#E7E5F4", minHeight: "calc(100vh - 60px)"}}>
            <Container size={1120} py={32}>
                <Outlet/>
            </Container>
        </Box>
    </>
);

export default AppLayout;

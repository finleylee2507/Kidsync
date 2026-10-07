import React from "react";
import {Button, Container} from "@mantine/core";
import styles from "./DependentDetails.module.css";

const DetailPageLayout = ({onBack, title, children}) => {
    return (
        <Container
            fluid
            sx={{
                backgroundColor: "#E7E5F4",
                height: "100%",
                minHeight: "100vh",
            }}
        >
            <Container pb={40}>
                <Button
                    onClick={onBack}
                    classNames={{root: styles.backButton}}
                    mt={10}
                >
                    Back
                </Button>

                <div className={styles.viewTitle}>{title}</div>

                {children}
            </Container>
        </Container>
    );
};

export default DetailPageLayout;

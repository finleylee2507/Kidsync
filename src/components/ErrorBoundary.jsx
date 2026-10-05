import React, {Component} from "react";
import {Button, Container, Flex, Image, Text} from "@mantine/core";
import errorImage from "../assets/images/error-image.jpeg";
import styles from "./ErrorBoundary.module.css";

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = {hasError: false};
    }

    componentDidCatch(error, info) {
        console.error("Error caught by error boundary:", error, info);
        this.setState({hasError: true});
    }

    render() {
        if (this.state.hasError) {
            return (
                <Container
                    fluid
                    sx={{
                        backgroundColor: "#EEE1C4",
                        height: "100%",
                        minHeight: "calc(100vh - 0px)",
                    }}
                >
                    <Flex direction="column" justify="center" align="center">
                        <Text fz={35} fw={600} align="center" mt="7%">
                            Oops! Something went wrong...
                        </Text>
                        <Text
                            c="#7c7d80"
                            sx={{maxWidth: "600px"}}
                            align="center"
                            mt={30}
                        >
                            We're really sorry for the inconvenience! Please try again later
                            or contact the dev team if the problem persists.
                        </Text>
                        <Image src={errorImage} height={250} width={250} mt={50}/>

                        {/* Full reload on purpose: it clears the crashed app state. */}
                        <Button
                            component="a"
                            href="/"
                            mt={30}
                            classNames={{root: styles.returnButton}}
                            w="100%"
                            maw={500}
                        >
                            Go Home
                        </Button>
                    </Flex>
                </Container>
            );
        }
        return this.props.children;
    }
}

export default ErrorBoundary;

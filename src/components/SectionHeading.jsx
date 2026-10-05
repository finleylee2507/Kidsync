import React from "react";
import styles from "./SectionHeading.module.css";

const SectionHeading = ({children}) => (
    <div className={styles.container}>
        <h1 className={styles.heading}>{children}</h1>
    </div>
);

export default SectionHeading;

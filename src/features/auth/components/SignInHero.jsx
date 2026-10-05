import React from "react";
import styles from "./Auth.module.css";
import landingImage from "../../../assets/images/Group6195.png";

// Left half of the sign-in page: illustration and product pitch.
const SignInHero = () => {
    return (
        <div className={styles.leftContainer}>
            <div className={styles.scrollIndicatorContainer}>
                <a href="#signInColumn">
                    <span></span>
                    <p className={styles.scrollIndicatorText}>Sign In</p>
                </a>
            </div>
            <div className={styles.heroImageContainer}>
                <img
                    className={styles.heroImage}
                    src={landingImage}
                    alt="Placeholder for Hero image"
                />
            </div>

            <div className={styles.heroImageOverlay}>
                <h1 className={styles.heroHeader}>
                    Say goodbye to anxiety and hello to peace of mind!
                </h1>
                <p className={styles.heroParagraph}>
                    Kidsync keeps your children safe by bridging the communication gap
                    between co-parents, caretakers, and babysitters and ensuring that
                    all parties have the most updated information to care for your
                    child.{" "}
                </p>
            </div>
        </div>
    );
};

export default SignInHero;

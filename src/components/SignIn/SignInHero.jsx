import React from "react";
import ExploreButtons from "./ExploreButtons";
import styles from "../../styles/Auth.module.css";
import landingImage from "../../assets/images/Group6195.png";

const SignInHero = ({explore, isSigningIn}) => {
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
                    alt=""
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
                <ExploreButtons {...explore} disabled={isSigningIn}/>
            </div>
        </div>
    );
};

export default SignInHero;

const PHONE_PATTERN = /^\+1 \(\d{3}\) \d{3}-\d{4}$/;

export const requiredPhone = (value) => {
    if (!value) {
        return "Please enter a phone number";
    }

    return PHONE_PATTERN.test(value) ? null : "Invalid phone number";
};

export const optionalPhone = (value) => {
    if (!value) {
        return null;
    }

    return PHONE_PATTERN.test(value) ? null : "Invalid phone number";
};

export const isEmail = (value) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
};

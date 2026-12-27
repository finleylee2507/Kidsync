// Firebase can return a list as an array, an object, or nothing at all.
export const toList = (value) => {
    if (Array.isArray(value)) {
        return value;
    }

    if (value && typeof value === "object") {
        return Object.values(value);
    }

    return [];
};

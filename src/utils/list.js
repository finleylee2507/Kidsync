// RTDB lists may be arrays, keyed objects or absent after the last item is removed.
export const toList = (value) => {
    if (Array.isArray(value)) {
        return value;
    }
    if (value && typeof value === "object") {
        return Object.values(value);
    }

    return [];
};

// Mutations must fail before writing when a stored list has a corrupt scalar shape.
export const readStoredList = (value, label) => {
    if (value === undefined || value === null) {
        return [];
    }
    if (typeof value !== "object") {
        throw new Error(`Invalid ${label} list`);
    }

    return Object.values(value).filter((item) => item !== null && item !== undefined);
};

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

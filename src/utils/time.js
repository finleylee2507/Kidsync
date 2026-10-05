export const convertTo12HourFormat = (timeString) => {
    if (typeof timeString !== "string" || !/^([01]?\d|2[0-3]):[0-5]\d$/.test(timeString)) {
        return "Not set";
    }

    const [hours, minutes] = timeString.split(":").map(Number);
    const period = hours >= 12 ? " PM" : " AM";

    return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")}${period}`;
};

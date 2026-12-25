// "14:05" -> "2:05 PM". Blank times are saved as "N/A".
export const convertTo12HourFormat = (time) => {
    if (!time || time === "N/A") {
        return "Not set";
    }

    const [hours, minutes] = time.split(":").map(Number);
    const period = hours >= 12 ? "PM" : "AM";

    return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${period}`;
};

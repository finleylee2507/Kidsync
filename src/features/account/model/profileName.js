// "Mary Ann van der Berg" -> {firstName: "Mary", lastName: "Ann van der Berg"}
// "Cher" -> {firstName: "Cher", lastName: ""}
// The first word is the first name; everything after it is kept as the last name.
export const splitDisplayName = (displayName) => {
    const words = typeof displayName === "string" ? displayName.trim().split(/\s+/) : [];
    const [firstName = "", ...rest] = words;

    return {firstName, lastName: rest.join(" ")};
};

// Reverse of splitDisplayName. An empty last name adds no trailing space.
export const joinDisplayName = (firstName, lastName) => {
    return [firstName, lastName]
        .map((part) => (part || "").trim())
        .filter((part) => part !== "")
        .join(" ");
};

// "Mary Ann van der Berg" -> {firstName: "Mary", lastName: "Ann van der Berg"}
// "Cher" -> {firstName: "Cher", lastName: ""}
export const splitDisplayName = (displayName) => {
    const [firstName, ...rest] = displayName.trim().split(/\s+/);

    return {firstName, lastName: rest.join(" ")};
};

export const joinDisplayName = (firstName, lastName) => {
    return [firstName.trim(), lastName.trim()].filter(Boolean).join(" ");
};

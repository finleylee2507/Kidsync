export const fromEmailToDbString = async (email) => {
    if (!email) {
        throw new Error("Email cannot be empty");
    }

    const data = new TextEncoder().encode(email);
    const hash = await crypto.subtle.digest("SHA-256", data);

    return Array.from(new Uint8Array(hash))
        .map((value) => value.toString(16).padStart(2, "0"))
        .join("");
};

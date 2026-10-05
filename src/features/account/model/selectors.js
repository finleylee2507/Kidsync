export const selectProfile = (user, allUsers) => {
    if (!user || !allUsers) {
        return undefined;
    }

    return allUsers[user.uid];
};

export const paths = {
    signIn: "/",
    signUp: "/sign-up-with-email",
    resetPassword: "/reset-password",
    accountSetup: "/create-profile",
    profileSettings: "/profile-settings",
    home: "/home",
    dependents: "/dependents",
    clients: "/clients",
    createDependent: "/create-dependents-profile",
    dependent: (id) => `/dependents/${encodeURIComponent(id)}`,
    editDependent: (id) => `/dependents/${encodeURIComponent(id)}/edit`,
    client: (id) => `/clients/${encodeURIComponent(id)}`,
};

export const profileUnavailableState = {
    routeNotice: "This profile could not be opened. Choose it again from the list.",
};

// Database keys can't contain dots. `database.rules.json` builds the same key, so change both together.
export const toEmailKey = (email) => email.toLowerCase().replaceAll(".", ",");

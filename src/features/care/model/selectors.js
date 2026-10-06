import {toList} from "../../../utils/list";

export const selectClientLinks = (profile) => toList(profile?.clients);

// Client links whose child record still exists.
export const selectVisibleClientLinks = (profile, records) =>
    selectClientLinks(profile).filter((client) => Boolean(records?.[client.id]));

export const selectInCareIDs = (profile, records) => {
    const links = selectClientLinks(profile);

    return toList(profile?.currentlyInCare).filter((id) =>
        Boolean(records?.[id]) && links.some((client) => client.id === id)
    );
};

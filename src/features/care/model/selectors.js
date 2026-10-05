import {toList} from "../../../utils/list";
import {isRecognizableDependent} from "../../dependents/model/record";

export const selectClientLinks = (profile) => toList(profile?.clients).filter(Boolean);
export const selectInCareLinks = (profile) => toList(profile?.currentlyInCare);

export const selectVisibleClientLinks = (profile, records) =>
    selectClientLinks(profile).filter((client) => isRecognizableDependent(records?.[client.id], client.id));

export const selectInCareIDs = (profile, records) => {
    const links = selectClientLinks(profile);

    return selectInCareLinks(profile).filter((id) =>
        isRecognizableDependent(records?.[id], id) && links.some((client) => client.id === id)
    );
};

export const findClientPermissions = (links, id) => links.find((link) => link.id === id)?.permissions;

export const toCareViewer = (profile) => ({
    ...profile,
    clients: selectClientLinks(profile),
    currentlyInCare: selectInCareLinks(profile),
});

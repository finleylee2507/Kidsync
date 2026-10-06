import {toList} from "../../../utils/list";
import {isRecognizableDependent} from "../../dependents/model/record";

export const selectClientLinks = (profile) => toList(profile?.clients).filter(Boolean);

export const selectVisibleClientLinks = (profile, records) =>
    selectClientLinks(profile).filter((client) => isRecognizableDependent(records?.[client.id], client.id));

export const selectInCareIDs = (profile, records) => {
    const links = selectClientLinks(profile);

    return toList(profile?.currentlyInCare).filter((id) =>
        isRecognizableDependent(records?.[id], id) && links.some((client) => client.id === id)
    );
};

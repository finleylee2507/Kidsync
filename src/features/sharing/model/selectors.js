import {toList} from "../../../utils/list";

export const selectCaretakerLinks = (dependent, allUsers) =>
    toList(dependent?.caretakers).filter((link) => Boolean(link) && Boolean(allUsers?.[link.id]));

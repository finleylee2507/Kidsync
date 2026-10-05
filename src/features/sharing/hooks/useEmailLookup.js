import {useDbData} from "../../../hooks/useDbData";

export const useEmailLookup = () => {
    const [mapping, error] = useDbData("/emailToID");

    return {mapping, error, loading: mapping === undefined};
};

import {useDbData} from "../../../hooks/useDbData";

export const useDependentRecords = () => {
    const [records, error] = useDbData("/dependents");

    return {records, error, loading: records === undefined};
};

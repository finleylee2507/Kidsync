import {useContext} from "react";
import {SessionContext} from "../context/SessionProvider";

export const useSession = () => {
    const session = useContext(SessionContext);

    if (!session) {
        throw new Error("useSession must be used inside SessionProvider");
    }

    return session;
};

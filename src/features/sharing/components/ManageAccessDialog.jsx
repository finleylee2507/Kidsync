import React from "react";
import {Modal} from "@mantine/core";
import {useMediaQuery} from "@mantine/hooks";
import AccessRow from "./AccessRow";
import EmptyState from "../../../components/EmptyState";
import emptyState from "../../../assets/images/empty_state4.png";
import {toList} from "../../../utils/list";

const ManageAccessDialog = ({dependent, opened, onClose}) => {
    const isMobile = useMediaQuery("(max-width:850px)");
    const caretakerLinks = toList(dependent.caretakers);

    return (
        <Modal
            opened={opened}
            centered
            onClose={onClose}
            title={`Who can see ${dependent.basic.firstName}'s profile`}
            size="xl"
            closeOnClickOutside={false}
            fullScreen={isMobile}
        >
            {caretakerLinks.length > 0 ? caretakerLinks.map((caretaker) => (
                <AccessRow
                    key={caretaker.id}
                    caretaker={caretaker}
                    dependent={dependent}
                    onRevoked={onClose}
                />
            )) : (
                <EmptyState
                    image={emptyState}
                    title="Not shared with anyone yet"
                    text="When you share this profile with someone, they will show up here."
                />
            )}
        </Modal>
    );
};

export default ManageAccessDialog;

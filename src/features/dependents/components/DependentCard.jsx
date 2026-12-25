import React from "react";
import {ActionIcon, Badge, Button, Group, Menu} from "@mantine/core";
import {useNavigate} from "react-router-dom";
import {faAngleDown} from "@fortawesome/free-solid-svg-icons";
import {faTrashCan} from "@fortawesome/free-regular-svg-icons";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import ChildCard from "../../../components/ChildCard";
import {paths} from "../../../routes/paths";

// On Home this is just the photo card. The Dependents page adds delete, edit and sharing.
const DependentCard = ({dependent, isOnHomePage, onRequestShare, onRequestManageAccess, onRequestDelete}) => {
    const navigate = useNavigate();
    const href = paths.dependent(dependent.id);
    const {firstName, lastName, relationship} = dependent.basic;
    const badge = relationship !== "N/A" && <Badge variant="outline">{relationship}</Badge>;

    if (isOnHomePage) {
        return <ChildCard child={dependent} href={href} badge={badge}/>;
    }

    const deleteButton = (
        <ActionIcon
            aria-label={`Delete ${firstName} ${lastName}`}
            variant="default"
            radius="xl"
            size={32}
            sx={{position: "absolute", top: 12, right: 12}}
            onClick={(event) => {
                event.stopPropagation();
                onRequestDelete(dependent.id);
            }}
        >
            <FontAwesomeIcon icon={faTrashCan}/>
        </ActionIcon>
    );

    return (
        <ChildCard child={dependent} href={href} badge={badge} photoAction={deleteButton}>
            <Group spacing={12} grow>
                <Button variant="outline" px="xs" onClick={() => navigate(paths.editDependent(dependent.id))}>
                    Update Info
                </Button>

                <Menu transition="pop-top-right" position="bottom-start" withinPortal>
                    <Menu.Target>
                        <Button px="xs" rightIcon={<FontAwesomeIcon icon={faAngleDown}/>}>
                            Manage Access
                        </Button>
                    </Menu.Target>
                    <Menu.Dropdown>
                        <Menu.Item onClick={() => onRequestManageAccess(dependent.id)}>
                            People with access
                        </Menu.Item>
                        <Menu.Item onClick={() => onRequestShare(dependent.id)}>
                            Share with someone
                        </Menu.Item>
                    </Menu.Dropdown>
                </Menu>
            </Group>
        </ChildCard>
    );
};

export default DependentCard;

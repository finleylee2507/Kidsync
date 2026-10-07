import React from "react";
import {ActionIcon, Badge, Button, createStyles, Group, Menu} from "@mantine/core";
import {useNavigate} from "react-router-dom";
import {faAngleDown} from "@fortawesome/free-solid-svg-icons";
import {faTrashCan} from "@fortawesome/free-regular-svg-icons";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import ChildCard from "../../../components/ChildCard";
import {paths} from "../../../routes/paths";

const PURPLE = "#6147FF";

const useStyles = createStyles((theme) => ({
    badge: {
        color: PURPLE,
        borderColor: PURPLE,
    },
    updateInfoButton: {
        flex: 1,
        color: PURPLE,
        borderColor: PURPLE,
    },
    manageAccessButton: {
        backgroundColor: PURPLE,
        "&:not([data-disabled])": theme.fn.hover({
            backgroundColor: PURPLE,
            opacity: 0.9,
        }),
    },
    trashIcon: {
        position: "absolute",
        right: "2%",
    },
}));

// On Home this is just the photo card. The Dependents page adds delete, edit and sharing.
const DependentCard = ({dependent, isOnHomePage, onRequestShare, onRequestManageAccess, onRequestDelete}) => {
    const {classes} = useStyles();
    const navigate = useNavigate();
    const href = paths.dependent(dependent.id);
    const fullName = `${dependent.basic.firstName} ${dependent.basic.lastName}`;

    const badge = (
        <Badge variant="outline" classNames={{root: classes.badge}}>
            {dependent.basic.relationship}
        </Badge>
    );

    if (isOnHomePage) {
        return <ChildCard child={dependent} href={href} isOnHomePage badge={badge}/>;
    }

    const deleteButton = (
        <ActionIcon
            aria-label={`Delete ${fullName}`}
            className={classes.trashIcon}
            variant="transparent"
            onClick={(event) => {
                event.stopPropagation();
                onRequestDelete(dependent.id);
            }}
        >
            <FontAwesomeIcon icon={faTrashCan} size="lg" color="#FFFFFF"/>
        </ActionIcon>
    );

    return (
        <ChildCard child={dependent} href={href} badge={badge} photoAction={deleteButton}>
            <Group spacing={30}>
                <Button
                    variant="outline"
                    classNames={{root: classes.updateInfoButton}}
                    onClick={() => navigate(paths.editDependent(dependent.id))}
                >
                    Update Info
                </Button>

                <Menu transition="pop-top-right" position="bottom-start" withinPortal>
                    <Menu.Target>
                        <Button
                            classNames={{root: classes.manageAccessButton}}
                            rightIcon={<FontAwesomeIcon icon={faAngleDown}/>}
                        >
                            Manage Access
                        </Button>
                    </Menu.Target>
                    <Menu.Dropdown>
                        <Menu.Item onClick={() => onRequestManageAccess(dependent.id)}>
                            Existing Access
                        </Menu.Item>
                        <Menu.Item onClick={() => onRequestShare(dependent.id)}>
                            Grant New Access
                        </Menu.Item>
                    </Menu.Dropdown>
                </Menu>
            </Group>
        </ChildCard>
    );
};

export default DependentCard;

import React from "react";
import {Button, Group} from "@mantine/core";
import {useNavigate} from "react-router-dom";
import ChildCard from "../../../components/ChildCard";
import {paths} from "../../../routes/paths";
import {addNotification} from "../../../services/firebase/notifications";
import {createNotification} from "../../notifications/model/notifications";
import {useCareActions} from "../hooks/useCareActions";

const ClientCard = ({client, profile}) => {
    const navigate = useNavigate();
    const href = paths.client(client.id);
    const {pending, isInCare, pickUp, dropOff} = useCareActions({client, profile});

    const openEmergencyInfo = () => {
        addNotification(client.creator, createNotification("emergencyOpened", profile, client));
        navigate(`${href}?view=emergency`);
    };

    return (
        <ChildCard child={client} href={href}>
            <Group spacing={12} grow>
                <Button
                    px="xs"
                    sx={(theme) => ({
                        color: "#C92A2A",
                        backgroundColor: "#FFE3E3",
                        borderColor: "#FF7676",
                        "&:not([data-disabled])": theme.fn.hover({backgroundColor: "#FFD6D6"}),
                    })}
                    onClick={openEmergencyInfo}
                >
                    Emergency info
                </Button>
                <Button
                    px="xs"
                    variant={isInCare ? "outline" : "filled"}
                    onClick={isInCare ? dropOff : pickUp}
                    disabled={pending}
                    loading={pending}
                >
                    {isInCare ? "Drop Off" : "Pick Up"}
                </Button>
            </Group>
        </ChildCard>
    );
};

export default ClientCard;

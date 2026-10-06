import React from "react";
import {Button, Group} from "@mantine/core";
import {useNavigate} from "react-router-dom";
import ChildCard from "../../../components/ChildCard";
import {paths} from "../../../routes/paths";
import useCareActions from "../hooks/useCareActions";

const ClientCard = ({client, profile, isOnHomePage}) => {
    const navigate = useNavigate();
    const href = paths.client(client.id);
    const {pending, isInCare, pickUp, dropOff} = useCareActions({clientId: client.id, profile});

    // One button that switches between picking the child up and dropping them off.
    const careButton = isInCare
        ? {label: "Drop Off", color: "grey", onClick: dropOff}
        : {label: "Pick Up", color: "green", onClick: pickUp};

    return (
        <ChildCard child={client} href={href} isOnHomePage={isOnHomePage}>
            <Group spacing={30}>
                <Button
                    radius="md"
                    sx={(theme) => ({
                        flex: 1,
                        backgroundColor: "#FF7676",
                        "&:not([data-disabled])": theme.fn.hover({opacity: 0.7}),
                    })}
                    onClick={() => navigate(`${href}?view=emergency`)}
                >
                    Emergency info
                </Button>
                <Button
                    radius="md"
                    style={{flex: 1, backgroundColor: careButton.color}}
                    onClick={careButton.onClick}
                    disabled={pending}
                    loading={pending}
                >
                    {careButton.label}
                </Button>
            </Group>
        </ChildCard>
    );
};

export default ClientCard;

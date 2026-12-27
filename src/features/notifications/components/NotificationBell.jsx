import React, {useState} from "react";
import {ActionIcon, Box, Indicator, Popover, ScrollArea, Text} from "@mantine/core";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import {Bell} from "tabler-icons-react";
import {useDbData} from "../../../hooks/useDbData";
import {markNotificationsRead} from "../../../services/firebase/notifications";
import {formatNotification, selectLatest, selectUnreadIds} from "../model/notifications";

dayjs.extend(relativeTime);

const NotificationBell = ({userId}) => {
    const [records] = useDbData(`/notifications/${userId}`);
    const [opened, setOpened] = useState(false);
    const unreadIds = selectUnreadIds(records);
    const latest = selectLatest(records);

    // Also runs on close, for messages that arrived while the list was open.
    const changeOpened = (next) => {
        setOpened(next);

        if (unreadIds.length > 0) {
            markNotificationsRead(userId, unreadIds);
        }
    };

    return (
        <Popover opened={opened} onChange={changeOpened} width={320} position="bottom-end" shadow="md" trapFocus>
            <Popover.Target>
                <Indicator label={unreadIds.length} size={18} color="red.8" offset={4}
                    disabled={unreadIds.length === 0}>
                    <ActionIcon
                        size={40}
                        radius="xl"
                        aria-label={`Notifications, ${unreadIds.length} unread`}
                        onClick={() => changeOpened(!opened)}
                    >
                        <Bell size={22}/>
                    </ActionIcon>
                </Indicator>
            </Popover.Target>
            <Popover.Dropdown p={0} aria-label="Notifications">
                <Text fw={600} px="md" py="sm">Notifications</Text>
                {latest.length === 0 ? (
                    <Text c="dimmed" fz="sm" px="md" pb="md">Nothing new yet.</Text>
                ) : (
                    <ScrollArea.Autosize mah={360}>
                        {latest.map((item) => (
                            <Box key={item.id} px="md" py="sm" sx={{borderTop: "1px solid #E7E5F4"}}>
                                <Text fz="sm">{formatNotification(item)}</Text>
                                <Text fz="xs" c="dimmed">{dayjs(item.createdAt).fromNow()}</Text>
                            </Box>
                        ))}
                    </ScrollArea.Autosize>
                )}
            </Popover.Dropdown>
        </Popover>
    );
};

export default NotificationBell;

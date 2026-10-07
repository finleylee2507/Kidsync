import {Avatar, createStyles, Group, Text} from "@mantine/core";

const useStyles = createStyles((theme) => ({
    name: {
        fontFamily: `Greycliff CF, ${theme.fontFamily}`,
    },
}));

export const DependentImage = ({avatar, name, title}) => {
    const {classes} = useStyles();
    return (
        <Group noWrap mb={20} mt={20}>
            <Avatar src={avatar} size={94} radius="md"/>
            <div>
                <Text fz="sm" tt="uppercase" fw={700} c="dimmed">
                    {title}
                </Text>

                <Text fz="xl" fw={500} className={classes.name}>
                    {name}
                </Text>
            </div>
        </Group>
    );
};

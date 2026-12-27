const MAX_SHOWN = 20;

const MESSAGES = {
    shared: (actor, child) => `${actor} shared ${child}'s profile with you`,
    emergencyOpened: (actor, child) => `${actor} opened ${child}'s emergency info`,
    pickedUp: (actor, child) => `${actor} picked up ${child}`,
    droppedOff: (actor, child) => `${actor} dropped off ${child}`,
};

export const createNotification = (type, actor, child) => ({
    type,
    actorName: actor.displayName,
    childName: child.basic.firstName,
    childId: child.id,
});

export const formatNotification = ({type, actorName, childName}) => MESSAGES[type](actorName, childName);

export const selectUnreadIds = (records) =>
    Object.keys(records ?? {}).filter((id) => !records[id].read);

// Newest first.
export const selectLatest = (records) =>
    Object.entries(records ?? {})
        .map(([id, record]) => ({...record, id}))
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, MAX_SHOWN);

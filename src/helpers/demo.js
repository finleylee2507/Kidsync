import {addNewUser} from "../services/firebase/accounts";
import {createUserAccountWithEmail, getSignedInUserId, signInWithEmail, signOut} from "../services/firebase/auth";
import {addNewDependent, getNewDependentKey} from "../services/firebase/dependents";
import {addNotification} from "../services/firebase/notifications";
import {saveAccess} from "../services/firebase/sharing";
import {DEMO_PEOPLE, LEO, MIA, SAMS_ACCESS} from "./demoFamily";
import {toEmailKey} from "./emailLookup";
import {createNotification} from "./notifications";

const EMAIL_DOMAIN = "demo.kidsync.example";

const stopIfFailed = (succeeded) => {
    if (!succeeded) {
        throw new Error("Couldn't set up the sample family.");
    }
};

// Creates the account and leaves it signed in.
const createPerson = async (role, familyId) => {
    const {emailName, ...details} = DEMO_PEOPLE[role];
    const email = `${emailName}-${familyId}@${EMAIL_DOMAIN}`;
    const password = crypto.randomUUID();

    const [isCreated] = await createUserAccountWithEmail(email, password);
    stopIfFailed(isCreated);

    const id = getSignedInUserId();
    const profile = {...details, id, email, isThirdParty: false, isProfileCompleted: true};
    stopIfFailed(await addNewUser(profile, toEmailKey(email), id));

    return {profile, password};
};

const addChild = async (details, parentId) => {
    const child = {...details, id: getNewDependentKey(), creator: parentId};
    stopIfFailed(await addNewDependent(child, child.id, parentId));

    return child;
};

// Every visitor gets their own family, so nobody can change what someone else sees.
// `role` is who they explore as: "parent" or "caretaker".
export const startDemo = async (role) => {
    try {
        const familyId = crypto.randomUUID().slice(0, 8);
        const sam = await createPerson("caretaker", familyId);
        const maya = await createPerson("parent", familyId);

        const leo = await addChild(LEO, maya.profile.id);
        await addChild(MIA, maya.profile.id);
        stopIfFailed(await saveAccess({childId: leo.id, caretakerId: sam.profile.id, link: SAMS_ACCESS}));
        await addNotification(sam.profile.id, createNotification("shared", maya.profile, leo));

        if (role === "caretaker") {
            const [isSignedIn] = await signInWithEmail(sam.profile.email, sam.password);
            stopIfFailed(isSignedIn);
        }

        return true;
    } catch {
        await signOut();
        return false;
    }
};

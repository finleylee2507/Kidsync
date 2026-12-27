import {addNewUser} from "../services/firebase/accounts";
import {createUserAccountWithEmail, getSignedInUserId, signInWithEmail, signOut} from "../services/firebase/auth";
import {addNewDependent, getNewDependentKey} from "../services/firebase/dependents";
import {addNotification} from "../services/firebase/notifications";
import {saveAccess} from "../services/firebase/sharing";
import {DEMO_PEOPLE, LEO, MIA, SAMS_ACCESS} from "./demoFamily";
import {toEmailKey} from "./emailLookup";
import {createNotification} from "./notifications";

const EMAIL_DOMAIN = "demo.kidsync.example";

// Both throwaway sign-ins stay in this browser, so the visitor can switch between the two people.
const STORAGE_KEY = "kidsync-demo-accounts";

const readAccounts = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");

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

    return {profile, account: {email, password}};
};

const addChild = async (details, parentId) => {
    const child = {...details, id: getNewDependentKey(), creator: parentId};
    stopIfFailed(await addNewDependent(child, child.id, parentId));

    return child;
};

// "parent", "caretaker", or null for people with their own account.
export const getDemoRole = (email) => {
    const accounts = readAccounts();

    return Object.keys(accounts).find((role) => accounts[role].email === email) ?? null;
};

export const getDemoCaretakerEmail = () => readAccounts().caretaker?.email ?? "";

export const switchDemoRole = async (role) => {
    const {email, password} = readAccounts()[role];
    const [isSignedIn] = await signInWithEmail(email, password);

    return isSignedIn;
};

export const endDemo = async () => {
    await signOut();
    localStorage.removeItem(STORAGE_KEY);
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

        localStorage.setItem(STORAGE_KEY, JSON.stringify({parent: maya.account, caretaker: sam.account}));

        if (role === "caretaker") {
            stopIfFailed(await switchDemoRole(role));
        }

        return true;
    } catch {
        await signOut();
        return false;
    }
};

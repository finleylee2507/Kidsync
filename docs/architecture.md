# Architecture

Kidsync is a React app that talks directly to Firebase. There is no server of its own: Firebase handles sign-in, data and
files, and pushes changes to every open browser.

```
pages  ->  components  ->  services/firebase  ->  Firebase
                                                     |
screen  <-  useDbData  <-  live subscription  <------+
```

## Where things are

- `src/pages`: one file per route. Loads data and puts components together.
- `src/components`: everything you see. `MyChild...` is the parent's side, `SharedChild...` is the caretaker's, and `Child...`
  is used by both. A component with extra files has its own folder, such as `ChildForm`. `common` holds general
  pieces, such as `EmptyState`.
- `src/hooks`: shared React logic, such as loading your children.
- `src/helpers`: shared rules with no React, such as permissions. `src/utils` has general functions, such as dates.
- `src/services/firebase`: the only code that imports the Firebase SDK.
- `src/context/SessionProvider.jsx`: the signed-in user and their profile, available everywhere.
- `src/config/firebase.js`: picks the local emulators or the real project.

After a save, the app doesn't update the screen's data by hand. Firebase sends the new value to every subscriber,
including the person who saved it.

## Sharing

A share is stored twice: under the child's `caretakers` and under the caretaker's `clients`. Each copy holds the
relationship and the allowed sections. **The two must always match**, so both are saved in one write: Firebase saves all of
it or none.

The two copies have different jobs. The rules trust only `caretakers`. `clients` tells the caretaker's app what to load.

## Who can see what

The app talks straight to Firebase, so `database.rules.json` and `storage.rules` are what protect the data. For example, Maya
shares Leo with Sam, but not his school details:

```
dependents/leo/caretakers/sam: { relationship: "babysitter", permissions: { emergency: true } }
```

- **Sam's app** asks for `dependents/leo/emergency` and gets it. Asking for `dependents/leo/education` is refused.
- **Every caretaker** can also see the child's name and photo.
- **Only Maya**, saved as Leo's `creator`, can change his profile or who sees it.
- **When Maya removes Sam**, Firebase stops his open connections to Leo's data right away.
- **Files** sit in the uploader's own folder. Caretakers open them through links saved in the child's `documents`.

`integration/tests/access-rules.integration.js` tries these as a parent, a caretaker and a stranger.

## Decisions

**React Context instead of a state library.** Firebase already keeps the data live, so the app only has to share the
session. Downside: any change to your own user record re-renders everything that uses the session.

**Access stored on both sides.** Each screen can read what it needs without searching the other table. Downside: every
change to sharing has to go through `src/services/firebase/sharing.js`, or the copies stop matching.

**Lookups by id instead of lists.** Permissions are saved as `{emergency: true}`, not `["emergency"]`, because Firebase
rules can't search a list. Downside: the checkboxes need a list, so the app converts between the two.

**Each section loads on its own.** A caretaker's app opens one connection per shared section, so nothing extra reaches their
browser. Downside: more code than loading the whole child.

**Local emulators by default.** `npm run dev` never touches the real project, and a live build needs an explicit opt-in.
Downside: contributors need Java.

**In-app notifications instead of texts or email.** They need no server, secret key or paid service. A failed
notification never blocks the action that caused it. Downside: people only see them while Kidsync is open.

**A new sample family for every visitor.** "Explore as a parent" creates two throwaway accounts and signs the visitor in
(`src/helpers/demo.js`). The same rules protect them as anyone else, and visitors can't change each other's family. Downside:
the accounts are never cleaned up.

## Known limits

- **Emails aren't verified.** Someone could sign up with another person's email before they do, and receive what is shared
  with that email.
- **Emails can be checked one at a time.** Any signed-in user can see whether an email has an account, and that person's name.
- **Document links outlive access.** Someone who saved a link can still open the file after losing access.
- **A caretaker can't leave a share.** Only the parent can remove it, so a stranger can clutter someone's list with children.
- **Uploads have no size or type limit**, and deleting a child doesn't delete its files.
- **Notifications are never deleted.** The bell shows the latest 20 but loads them all.

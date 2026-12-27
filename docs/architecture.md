# Architecture

Kidsync is a React app that talks directly to Firebase. There is no server of its own: Firebase handles sign-in, data and
files, and pushes changes to every open browser.

```
pages  ->  features  ->  services/firebase  ->  Firebase
                                                   |
screen  <-  useDbData  <-  live subscription  <----+
```

## Where things are

- `src/pages`: one file per route. Loads data and puts features together.
- `src/features`: the app's areas (`account`, `auth`, `dependents`, `sharing`, `care`, `notifications`).
- `src/services/firebase`: the only code that imports the Firebase SDK.
- `src/context/SessionProvider.jsx`: the signed-in user and their profile, available everywhere.
- `src/config/firebase.js`: picks the local emulators or the real project.

After a save, the app doesn't update the screen's data by hand. Firebase sends the new value to every subscriber,
including the person who saved it.

## Sharing

A share is stored twice: in the child's `caretakers` list, which the parent manages, and in the caretaker's `clients`
list, which decides what the caretaker sees. Each copy holds the relationship and the allowed sections. **The two must
always match**, so granting, changing and removing access each write both.

## Decisions

**React Context instead of a state library.** Firebase already keeps the data live, so the app only has to share the
session. Downside: any change to a user record re-renders everything that uses the session.

**Access stored on both sides.** Each screen can read the list it needs without searching the other table. Downside: the
two writes happen one after the other, so a failure in between leaves them different until the user retries. A single
multi-path update would fix this.

**Local emulators by default.** `npm run dev` never touches the real project, and a live build needs an explicit opt-in.
Downside: contributors need Java.

**In-app notifications instead of texts or email.** They need no server, secret key or paid service. A failed
notification never blocks the action that caused it. Downside: people only see them while Kidsync is open.

## Known limits

- **Access is not enforced by the database.** Hidden sections are hidden only on screen, and the rules let any signed-in
  user read and write all data. Stricter rules alone would break the app, because it loads the full `users`, `dependents`
  and `emailToID` tables. It first needs to load only the records each person may see. This has to be done before real
  families use it.
- **Notifications are never deleted.** The bell shows the latest 20 but loads them all.

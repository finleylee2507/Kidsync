# Kidsync

Keep everyone who looks after your kids on the same page.

![Kidsync landing page](src/assets/images/landing_page.png)

## About

When a child is cared for by more than one person (co-parents, grandparents, babysitters, school staff), the important
details tend to live in someone's head or a scattered group chat. Kidsync gives parents one place to keep that
information and share exactly the parts each caretaker needs.

Kidsync started as a three-week team project and has since been refactored and cleaned up. The team's original
working rules are kept in [DeveloperRules.md](DeveloperRules.md).

The 2026 refactor was done with AI coding agents, with Finley setting the direction and making the design decisions. The
agents' working rules are in [AGENTS.md](AGENTS.md), and [docs/architecture.md](docs/architecture.md) explains how the
app works and why.

### What you can do

**As a parent**

- Create a profile for each child: basic info, emergency contacts, school details, general care notes (routines,
  allergies, medications), documents like insurance cards and immunization records, and reminders for caretakers.
- Share a child's profile with another Kidsync user and choose which sections they can see. Emergency information is
  always shared.
- Change what a caretaker can see, or revoke their access, at any time.

**As a caretaker**

- See every child that has been shared with you under Shared with Me.
- Mark when you pick a child up or drop them off. Children currently with you show up under In My Care on the home page.
- Open a child's emergency information in one tap.

Changes show up for everyone in real time. The bell in the menu tells caretakers when a profile is shared with them, and
tells parents when a caretaker picks their child up, drops them off or opens the emergency information.

### Built with

[![React][react-badge]][react-url]
[![Mantine][mantine-badge]][mantine-url]
[![Firebase][firebase-badge]][firebase-url]

- React 18 with React Router, built with Vite
- Mantine UI components and forms
- Firebase Authentication, Realtime Database and Storage
- Vitest and Testing Library for tests

## Roadmap

- [ ] Share information with caretakers who don't have an account
- [ ] Time-limited access for caretakers
- [ ] A task list caretakers can check off
- [ ] Text or email alerts for when Kidsync isn't open

## Known limitations

- Emails aren't verified, so someone could sign up with another person's email before they do.
- Any signed-in user can check whether an email has an account, and see that person's name.
- Someone who saved a document's link can still open it after losing access.
- A caretaker can't remove a child someone shared with them. Only the parent can.
- Uploads have no size or type limit, and deleting a child doesn't delete its files.
- Google sign-in hasn't been tested against a live Google account yet.

## Local development

The app runs against the Firebase emulators, so you don't need a Firebase account and nothing touches a real project.
You need Node 18+ and Java 11+ (the emulators run on Java).

1. Install dependencies:
   ```sh
   npm install
   ```
2. In one terminal, start the local Auth, Realtime Database and Storage emulators:
   ```sh
   npm run emulators
   ```
   Wait for "All emulators ready!". The first run downloads the emulators, so it takes a minute.
   A warning about not being logged in to Firebase is fine.
3. In a second terminal, start the app and open http://localhost:5173:
   ```sh
   npm run dev
   ```

### Trying it out

The quickest way: on the sign-in page, choose **Explore as a parent** or **Explore as a caretaker**. It opens a sample
family that only you can see, and the bar at the top switches between the two people.

To use your own accounts instead, sign up with any made-up email (e.g. `parent@example.test`), sign in, fill in your profile and add a child.

To see the caretaker side, sign up a second made-up account. Share the child with it from
Manage Access > Share with someone, then sign in as that account and open Shared with Me.

The emulator dashboard at http://127.0.0.1:4000 shows the saved users, records and files.

### Keeping your data

Everything is wiped when the emulators stop. To keep your data between runs, start them like this instead
(the data is saved to `local/data`, which git ignores):

```sh
npm run emulators -- --import local/data --export-on-exit local/data
```

Data saved before the access rules were added has an older shape and won't load. Delete `local/data` and start again.

`npm run emulators` uses `firebase.json` and the same `database.rules.json` and `storage.rules` that get deployed
to the real project.

### Tests

- `npm test` runs the unit tests. No emulators needed.
- `npm run test:integration` checks who can read and change what, as a parent, a caretaker and a stranger. Start the
  emulators first with `npm run emulators`.

## Team

Vedant Apte, Finley Li, Hongle Che, Rawan Mohamed, Shiyuan Duan, Elina Rawat, Evan Waite and Vincent Wei.

## Acknowledgments

- [Mantine UI](https://mantine.dev/)
- [Font Awesome](https://fontawesome.com)
- [Tabler Icons for React](https://tabler-icons-react.vercel.app/)

## License

MIT. See [LICENSE](LICENSE).

[react-badge]: https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB
[react-url]: https://reactjs.org/
[mantine-badge]: https://img.shields.io/badge/-Mantine-blue
[mantine-url]: https://mantine.dev/
[firebase-badge]: https://img.shields.io/badge/-Firebase-red
[firebase-url]: https://firebase.google.com/

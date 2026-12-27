# Agent guidelines

Read [docs/architecture.md](docs/architecture.md) before changing how data is stored or shared.

## Commands

- `npm install`: install dependencies
- `npm run emulators`: start local Auth, Database and Storage (needs Java 11+). Keep it running
- `npm run dev`: start the app at http://localhost:5173, connected to the emulators
- `npm test`: unit tests, no emulators needed
- `npm run test:integration`: access rule tests, with the emulators running. Run them after changing the rules or `src/services/firebase`
- `npm run build`: production build

## Limits

- Use the emulators and made-up data only. Never turn on live mode or run `firebase deploy`.
- Never read or commit `.env.*.local` files. Never put a secret in `src/`: everything there reaches the browser.
- Ask before adding a dependency or changing `database.rules.json` or `storage.rules`.
- Don't keep old code paths for backward compatibility. Update the callers and delete the old version.

## Code

- Only `src/services/firebase/` may import the Firebase SDK. Database and storage writes there return a success value instead of throwing, so check it.
- Read live data with `useDbData`, or `useDbPaths` for several paths. Load only what this person may see: the rules refuse whole tables.
- Where code goes: whole screens in `src/pages/`, anything you see in `src/components/`, shared React logic in `src/hooks/`, plain functions about Kidsync in `src/helpers/`, general ones in `src/utils/`.
- A component gets its own folder only when it has extra files, such as a hook only it uses. Its `index.js` exports what the rest of the app may use. Files inside the folder import each other directly, not through `index.js`.
- `src/components/common/` holds pieces that know nothing about children or accounts, such as `EmptyState`.
- Names say whose side a file is on: `MyChild...` for the parent, `SharedChild...` for the caretaker, `Child...` for both.
- Colors, corner radius and heading font come from `src/styles/theme.js`.
- Prefer a few direct functions over new layers or generic helpers.
- Exit early instead of nesting ifs or chaining `else if`. Give a condition with several parts a name.
- Comment only where a reader would ask "why?", in one short line.
- In the UI, say "child" and "caretaker". The database, URLs and variables still use the older names `dependent` (my child) and `client` (a child shared with me).

## Checking your work

1. Try the change in the browser against the emulators. For anything shared, open a parent and a caretaker in two separate browser profiles.
2. Update the tests next to the code, in its `tests/` folder. Add new ones for real risks, not for coverage.
3. Run `npm test`, `npm run test:integration` and `npm run build`.

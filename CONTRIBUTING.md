# Contributing to ServiceLoop

Thanks for your interest in contributing! ServiceLoop is a local-first vehicle maintenance tracker targeting **Web, Android, and iOS**. This guide covers the tech stack, local setup, data synchronization internals, conventions, and how to submit changes

## Before you start

- Open an issue to discuss significant changes or new features before writing code
- For bug reports, include reproduction steps, browser and operating system versions, and whether folder synchronization was enabled
- Contributions are licensed under the project's [AGPL-3.0 license](LICENSE)

## Tech stack

| Layer          | Tools                                                                                              |
| -------------- | -------------------------------------------------------------------------------------------------- |
| Framework      | Expo SDK 58, React Native 0.88, React 19, Expo Router                                              |
| Language       | TypeScript (strict)                                                                                |
| UI             | React Native Paper (Material 3), react-native-paper-dates, Reanimated                              |
| State          | Small external store (`useSyncExternalStore`) with typed mutations                                 |
| Error handling | [`neverthrow`](https://github.com/supermacro/neverthrow) `Result` types across filesystem adapters |
| Storage        | IndexedDB via `idb-keyval`, File System Access API, JSON file sync                                 |
| PWA / web      | Workbox service worker, custom manifest and icons                                                  |
| Deployment     | GitHub Actions -> GitHub Pages; EAS for native builds                                              |

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 22 or newer and npm
- A Chromium-based desktop browser (Chrome, Edge, Brave) for testing folder sync
- Android/iOS tooling or EAS only if you are touching native scaffolding (native persistence is not implemented yet)

### Run locally

```bash
git clone https://github.com/BFUR64/ServiceLoop.git
cd ServiceLoop
npm install
npx run build:web
npx expo serve
```

When the app loads, choose a folder for your local data. ServiceLoop reads and writes `service-loop.json`

### Production web build

```bash
npm run build:web
```

This exports the web app with `expo export -p web` into `dist/` and generates the service worker (`dist/sw.js`) with Workbox. Pushing to `main` automatically builds and deploys the web app to GitHub Pages via [`.github/workflows/static.yml`](.github/workflows/static.yml)

> The web build is configured for GitHub Pages under the `/ServiceLoop` base path (see `experiments.baseUrl` in `app.json`, `public/index.html`, and `workbox-config.js`), however, `npx expo serve` will always run at the root URL

## Data synchronization

Synchronization is a core part of ServiceLoop. The browser copy in IndexedDB and `service-loop.json` in the selected folder are kept in step using a monotonically increasing `revision` counter.

1. Every in-app change updates the in-memory store, increments `revision`, and writes the full document to IndexedDB (key `service-data`)
2. On startup, the folder handle saved in IndexedDB (key `service-data-handler`) is restored. If permission was revoked, the app prompts you to grant access again or pick a folder
3. Initial load reads `service-loop.json` from the folder. If the file is missing, it is created from local data. The loaded file is then written to IndexedDB and applied to the current session
4. A background updater runs every second while the app is open. It re-reads the file and compares its `revision` with the local copy:
   - **File revision is higher**: the file replaces local data (and the UI updates)
   - **Local revision is higher**: local data overwrites the file
   - **Revisions are equal**: both copies are assumed synchronized; no write happens, even if their contents differ
   - **File is missing**: the file is recreated from local data
5. Load and save errors trigger recovery flows: re-requesting folder permission, choosing another folder when the file is corrupt or conflicts with a directory, and snackbars with a retry action for failed writes

Because the comparison is purely numeric, synchronization assumes `service-loop.json` is only modified by ServiceLoop. Manual edits, external tools, or simultaneous edits across devices can be overwritten or ignored (see the Limitations section in the README). Changes are persisted to IndexedDB immediately, while mirroring to the file can lag by up to about one second

## Data format

`service-loop.json` is a single JSON document containing all vehicles and their items:

```json
{
  "schemaVersion": 1,
  "revision": 1,
  "vehicles": [
    {
      "id": "b3c0d6b5-2c6a-4f5e-9f0a-1a2b3c4d5e6f",
      "nickname": "Daily",
      "note": null,
      "make": "Honda",
      "model": "CBR500R",
      "trim": null,
      "year": "2022",
      "engine": "471 cc parallel twin",
      "fuel": "Petrol",
      "currentOdometer": 12450,
      "taskItems": [
        {
          "id": "0f1e2d3c-4b5a-6978-8796-a5b4c3d2e1f0",
          "name": "Replace rear tyre",
          "note": "Check tread depth first",
          "priority": true
        }
      ],
      "maintenanceItems": [
        {
          "id": "9a8b7c6d-5e4f-3a2b-1c0d-9e8f7a6b5c4d",
          "name": "Engine oil change",
          "note": null,
          "dateServiced": "2026-09-01T00:00:00.000Z",
          "mileageServiced": 10000,
          "intervalKm": 5000,
          "intervalTime": { "value": 12, "unit": "month" },
          "priority": false
        }
      ]
    }
  ]
}
```

- `intervalTime.unit` is one of `"day"`, `"week"`, `"month"`, or `"year"`
- `intervalKm` and `intervalTime.value` are optional (`null` disables that axis)
- `schemaVersion` is currently `1`; there is no schema validation or migration logic yet
- The TypeScript definitions live in [`src/models/service-data.ts`](src/models/service-data.ts)

## Project conventions

### Structure and navigation

- Use **Expo Router**; routes live in `src/app/` and every file there is a screen. Keep components, hooks, and utilities outside `src/app/`
- Match the existing structure, naming, and patterns in surrounding code

### Platform-specific modules

- Web and native implementations use the `.web.ts` and `.native.ts` suffix convention, resolved through `moduleSuffixes` in `tsconfig.json`
- Keep platform code behind the shared interface files (for example under `src/filesystem/adapters/`) so both platforms typecheck
- Native adapters are placeholders today. Changes that touch shared interfaces must keep the native stubs compiling

### TypeScript and error handling

- TypeScript is strict, including `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noUnusedLocals`, `noUnusedParameters`, and `verbatimModuleSyntax`. Use `import type` for type-only imports and handle possibly-undefined indexed values
- Filesystem adapters and similar fallible operations return [`neverthrow`](https://github.com/supermacro/neverthrow) `Result` types. Handle errors explicitly and use exhaustive switches with `assertNever` for unions

### Dependencies and native configuration

- Install Expo and React Native packages with `npx expo install <package>` so SDK-compatible versions are selected
- This project targets **Expo SDK 58**; check the [versioned Expo docs](https://docs.expo.dev/versions/v58.0.0/) rather than relying on memory, since Expo APIs change between SDKs
- Configure native behavior in `app.json` and config plugins

### Data and synchronization

- The data file `service-loop.json` is a fixed-name, single-document store (`ServiceData` in `src/models/service-data.ts`)
- Every mutation must increment `revision`, update the in-memory store, and persist to IndexedDB through `src/state/service-data-mutation.ts`. Folder sync compares only `revision` numbers, so changes to mutation behavior or sync logic need careful review and matching updates to the README (including Limitations)
- Changes to the data shape must stay compatible with `schemaVersion: 1`

## Checks

Run these before opening a pull request:

```bash
npx expo lint
npx tsc --noEmit
npm run build:web
```

The last command is the production web build. Run it if your changes touch web bundling, routing, PWA files, or service worker config

There is no automated test suite yet. Manually verify affected flows in a Chromium-based browser. For example: adding/editing vehicles and items, maintenance due calculations, marking service complete, folder selection and permission recovery, and folder sync

## Commit and pull request guidance

- Keep pull requests focused and describe what changed and why
- Include testing steps and the browser/OS you used.
- Link related issues
- Update the README (features, platform support, limitations) when behavior changes
- Do not commit generated or local-only files such as `node_modules/`, `dist/`, `.expo/`, `example/`, or your personal `service-loop.json`

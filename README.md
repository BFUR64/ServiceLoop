<div align="center">

# ServiceLoop

### Keep your vehicles maintained. Keep everything organized

**Local-first vehicle maintenance tracker**

[**Open Web App**](https://bfur64.github.io/ServiceLoop/)

<!-- Hero screenshot: screenshots/desktop.png. Replace the placeholder images in screenshots/ with real captures. -->

[![ServiceLoop dashboard](screenshots/desktop.png)](https://bfur64.github.io/ServiceLoop/)

[![Web app](https://img.shields.io/badge/Web%20app-available-2563eb?style=flat-square)](https://bfur64.github.io/ServiceLoop/)
[![Android](https://img.shields.io/badge/Android-in%20development-3DDC84?style=flat-square&logo=android&logoColor=white)](#platform-support)
[![iOS](https://img.shields.io/badge/iOS-planned-000000?style=flat-square&logo=apple&logoColor=white)](#platform-support)

</div>

## Screenshots and feature highlights

ServiceLoop keeps your garage, schedules, and service history in one place

### Your garage, at a glance

Manage multiple vehicles and monitor their maintenance status

![Your garage in ServiceLoop](screenshots/garage-overview.png)

### Maintenance tracking

Track service intervals using both mileage and elapsed time. The dashboard shows what needs attention first, and lets you record completed service with the current date and odometer in one tap

![Maintenance tracking in ServiceLoop](screenshots/maintenance-tracking.png)

### Your data stays yours

Keep data locally and synchronize it with a folder. Changes are saved on your device and mirrored to `service-loop.json` in a folder you choose

![Local storage and folder sync in ServiceLoop](screenshots/data-ownership.png)

## Open the web app

Launch ServiceLoop: https://bfur64.github.io/ServiceLoop/

Open it in a supported browser (see [Limitations](#limitations)). On first launch, choose a folder where ServiceLoop can keep `service-loop.json`. To install it as an app, use your browser's **Install ServiceLoop** (if on Chrome)

## Features

- **Multi-vehicle garage**: Vehicle specs, notes, current odometer, and a separate schedule for every vehicle
- **Tasks and maintenance**: One-off to-dos alongside recurring service with distance (km) and time (days, weeks, months, years) intervals
- **Priority and due status**: Star important items, see remaining kilometers and days, and follow colour-coded progress bars
- **One-tap service records**: Mark maintenance complete with today's date and the current odometer
- **Local-first sync**: Your data is saved on your device and mirrored to `service-loop.json` in a folder you choose, with automatic conflict checks
- **Works offline**: Installable and usable without a connection after the first load, and follows your system light/dark theme

## Platform availability

ServiceLoop currently runs on the web, with native Android and iOS support planned

- **Web**: Available now. Installable and usable offline after the first load
- **Android**: In development
- **iOS**: Planned

## Limitations

ServiceLoop is under active development. Known limitations:

- **Native mobile apps are not available yet.** Android and iOS are planned, but native builds cannot store your data yet
- **The web app currently requires a Chromium-based desktop browser.** Firefox, Safari, and other browsers get a degraded experience
- **No manual JSON import or export.** ServiceLoop synchronizes its data through a selected folder, but does not currently provide dedicated download or upload controls
- **Folder synchronization is revision-based, not a merge.** ServiceLoop decides which copy is newer using a revision counter instead of combining changes. Do not edit `service-loop.json` by hand: manual edits will be ignored unless you bump the revision counter. Simultaneous edits from two tabs or devices can overwrite each other with no warning
- **ServiceLoop cannot distinguish between files.** It always uses the fixed file `service-loop.json` in the folder you choose and treats any file with that name as its data, without checking where it came from or whether its contents are valid. Picking a folder that already contains a `service-loop.json` replaces your current data with that file's contents. Renamed copies or multiple data files are not recognized
- **Older or incompatible data files are not migrated yet.** Data files from other versions may not load or behave correctly
- **Sync only runs while the app is open.** The folder file is checked approximately once per second. External changes are picked up during the next check while the app is running, or on the next launch if the app was closed

## Contributing

Contributions are welcome! Read [CONTRIBUTING.md](CONTRIBUTING.md) for the tech stack, local setup, data synchronization internals, coding conventions, and build instructions. Bug reports and feature requests can be filed through [GitHub Issues](https://github.com/BFUR64/ServiceLoop/issues)

## License

Licensed under the [GNU Affero General Public License v3.0](LICENSE)

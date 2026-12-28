# SCDDB 0.8.7 · Analyse-Einstieg

Current version is 0.8.7 using external SDK 5.0.5. The read-only entire overlay browser source is served at /obs-overlay; its renderer and shared visibility/tab policy live in obs-overlay.js and obs-overlay-policy.js. The main-window controls are in obs-overlay-ui.js. SDK adoption does not change the connection algorithm. Review phases 1–4 are documented in Programmdokumentation outside the source tree. Runtime tests and limitations are listed in Aufgaben.md. The new value-transform.js module shares display conversion between catalogue, text, history and thresholds. The main window hosts embedded dashboards, with a separate overlay window. dashboard-tools.js retains undo/redo; removed toolbar actions remain available through existing backend APIs.


Start with app/package.json (version), app/server.mjs (HTTP/gRPC), app/settings.mjs (persistence), app/public/obs-dashboard.js (OBS source management), app/public/dashboard.js and window-options.js (dashboard), app/desktop/Program.cs and DashboardWindow.cs (Windows host). tools/build-windows.mjs and tools/build-desktop.ps1 produce the Windows application.

All original application sources, existing tests, lockfiles, build scripts and documentation are included as UTF-8 files. Historical 0.8.6 test results do not establish the current build status. External CIG SDK, generated SDK catalogues, dependencies, personal settings and credentials are excluded. See SOURCE-BUILD.md for SDK setup. The archive is unencrypted standard ZIP. SOURCE-TEXT.txt is a concatenated UTF-8 copy of text sources for upload interfaces that do not extract ZIP files; original paths are marked before each file. FILE-MANIFEST.txt lists original files and SHA-256 hashes. Images remain in their original files.

Window roles: main SCDDB hosts / and /obs-kacheln; native dashboard and overlay use /dashboard in separate reused windows. /obs-dashboard remains an alias. OBS deletion removes the saved link flag, preserving shared tile profiles.

0.8.6 entry points: tile-visual.js (visual options, rendering, warnings), dashboard-tools.js (tab files, history, group geometry, telemetry recording/playback), features-086.test.mjs and tools/test-browser-086.mjs (regression coverage).

0.8.6-001: regression coverage in regressions-086001.test.mjs, sample-age.js; browser test includes retained widget DOM, groups and touch jitter. Native OBS navigation checked by test-native-navigation-086001.mjs.

0.8.6-002: overlay-settings.js controls shared overlayPresentation independently of dashboard window options; no test suites run for this version.

0.8.6-003: dashboard hosted inside MainWindow; separate overlay close IPC; scoped dashboard/overlay presentation; new bidirectional ring styles. No tests run for this version.

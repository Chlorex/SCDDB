# Changelog

## 0.8.7

Version 0.8.7 combines dashboard, transparent window overlay and OBS browser source improvements. OBS settings now include the entire overlay. 191 actions have searchable translations in three languages. Warnings can reveal hidden overlay tiles for five seconds. The external shortcut helper can be rolled back with SCDDB_HOTKEY_MODE=legacy. Uses SDK 5.0.5. Use borderless windowed mode and matching privileges for the window overlay. Reliable shortcut delivery inside Star Citizen still requires practical verification.

## 0.8.7-002

Localized action names, tile menu element information, consolidated OBS settings, reversible external shortcut helper and five-second warnings for hidden overlay tiles.

## 0.8.7-001 · SDK 5.0.5 and the entire overlay in OBS

Under 05 / Dashboard, copy the fixed URL for a transparent browser source of the entire overlay. Add it in OBS at your scene resolution, for example 1920 × 1080. Tiles, positions, sizes, colours, transparency, histories and warnings update live. The source has no editing handles and cannot trigger game actions. Visibility is independent; optionally, OBS follows the hotkey of an open overlay window. It follows the active overlay tab by default, with a fixed dashboard available as an alternative. SDK paths and build metadata now use 5.0.5. The telemetry schema is unchanged.


## 0.8.6-010

Value bounds apply only to the separate overlay. An optional fullscreen warning shrinks a red frame from the edges of the overlay view to the triggering tile in one second. The local tile pulse remains the default.


## 0.8.6-009 · Display and stability review

Unified numeric conversion and decimal overrides. Longer histories retain samples and show gaps. Action buttons stay disabled during requests. Improved dialogs, grid menu and state selection. Released resources on page exit and reduced repeated layout and file work. Overlay-only range filtering and the fullscreen warning remain scheduled for 0.8.6-010.


## 0.8.6-008-Test

Automatic tab selection by movement, crew role and operator mode. Four pixel distances show the space to the grid edges while dragging. Editing survives brief focus loss. Fixed browser launch, theme selection and translated section headings.

[Deutsch](CHANGELOG.md) · [English](CHANGELOG.en.md) · [Français](CHANGELOG.fr.md)

## Unreleased

### Intermediate versions 0.8.6-001 through 0.8.6-007

Added the missing release notes based on Aufgaben.md and README.md. 0.8.6-001 covers restore, undo/redo, load notices and telemetry age. 0.8.6 covers tile rendering, dashboard tools, OBS sources and local recording. 0.8.6-002 covers overlay controls and appearance. 0.8.6-003 covers the dashboard inside the main window and additional tile visualizations. 0.8.6-004 through 0.8.6-007 cover grid and toolbar work, actor and overlay options, project tracking, and fixes for dialogs, warning pulses and tile dragging.


### 0.8.6-003 · local

The dashboard opens as a view inside the SCDDB main window; browser views remain available. Adjust/Close dashboard are native-only. Closing the overlay uses a separate command and never closes the dashboard. Three palette-based shapes (ring, double ring, radial octagon) offer optional centered readings with bidirectional edge buildup. Removed favourites/recent filters. Overlay background is transparent; grid and hidden tiles appear only while editable. Clickable is renamed Editable. Main logo: logo_scddb.png; project-link logo: logo_projekt1492.png at 64 × 64 px. Tests not run; no publication.


### 0.8.6-002 · local

Source relocation: the active source tree is now `Quellcode/`; SDK fallback, current deployment script and backup entry points updated. No version change or publication.

The dashboard’s Adjust overlay dialog applies fullscreen, always-on-top, clickability and locking immediately to the overlay only. Tile frames, colors and transparency update for action tiles too. Overlay menus are reduced to add tile, grid, adjust/close overlay and tabs. Traffic statistics and data-age labels are removed. A red connection/passphrase notice opens passphrase entry; it applies for the current session. New 180 × 180 px Projekt 1492 logo on the main page. Application and desktop tests were not run.


### 0.8.6-001 · local

- Backups restore to their original tab or a new tab, with target confirmation; source IDs and current OBS flags are preserved and occupied/locked data protected. Undo/redo changes only affected geometry/tiles, retaining later metadata. Load warnings are transient and invalid files report their backup name. Data age uses local receipt time (1–2 seconds); unrelated settings preserve charts and warnings. Fixed touch tolerance/click suppression, stable OBS groups, translated multi-readings and rendering/rolling traffic metrics. Deleting a tile retains saved OBS links.


### 0.8.6 · local

Open a tile’s context menu and choose **Settings → Display and warnings** for compact text, dial, semicircle, vertical bar, sparkline and multiple readings. Title and value scale independently. History spans 10–600 seconds; warning thresholds use hysteresis and cooldown. Each tile can show data age and missing values.

The dashboard toolbar provides Mining, Salvage and Combat templates using existing catalogue fields, tab import/export, layout backups and undo/redo. Multiple selection via the button or Shift-click supports alignment, distribution and shared grid steps. Overlapping changes are rejected atomically. Tablet mode enlarges handles; a long touch opens the tile menu.

Favourites and recently used items are available in the tile editor. Actions show their availability. OBS Tiles supports searching, grouping and sorting by name or creation time. OBS browser sources remain a practical helper for streamers and use the same tile displays.

**Start/Stop recording** saves your telemetry locally as JSON. **Load recording** replays it in the current dashboard; game actions are disabled during playback. The toolbar shows data rate and age of the last frame. Recordings are not uploaded.

Limits: undo/redo retains 20 geometry/tile steps per tab until service restart; up to 20 layout backups persist locally. Recording samples at most twice per second and stops automatically at 7,200 frames or roughly 20 MiB. Templates never invent unavailable SDK fields. Warnings are visual. Live-game, sustained OBS-load and real-tablet tests are still pending.



### 0.8.5.7-005 · local

- Deleting an OBS link requires confirmation. Overlay inherits theme and language without separate selectors. Dashboard and overlay tab locks are stored independently. Removed the multiple-dashboard switch; one dashboard and one overlay remain available.
- Tests not run / nicht ausgeführt / non exécutés. Keine Veröffentlichung.


### 0.8.5.7-004 · local

- OBS previews share one stream instead of occupying HTTP connections per iframe. Navigation handlers attach before loading. Shutdown hides and stops the web view before stopping the service.
- Tests not run / nicht ausgeführt / non exécutés. Keine Veröffentlichung.


### 0.8.5.7-003 · local

- Repaired OBS buttons and WebView2 navigation; hardened reconnect/shutdown, update bodies, sequences and grid capacity. Cached/optimized QR codes, layout signatures, color wheel and enum labels; improved demo, auto-save, passphrase and action feedback.
- Tests: non exécutés / not run / nicht ausgeführt. GitHub: keine Veröffentlichung.


### 0.8.5.7-002 · local

- Three separate window roles: SCDDB including OBS tiles, Dashboard and Overlay. Dashboard and overlay windows are reused. The OBS stylesheet is served; editing uses a direct link and deletion uses the shared authenticated SettingsClient with one retry on 403. Compiled locally; no tests or publication.

### 0.8.5.7 · local

- The OBS Dashboard is now called OBS Tiles. Back and Open Dashboard are direct navigation links; the old route remains available as an alias.
- Overlay mode and Close Overlay are visible in the regular dashboard too. Overlay windows start in edit mode with the menu visible.
- Window options now include a grid-dot switch. Dots are always hidden in active overlay mode and follow the window setting in edit mode.
- The three main SCDDB buttons now share one button style. Overlay settings, including grid dots, remain available from the dashboard.
- Windows app compiled and installed locally; source ZIP and documentation updated. Tests were not run; nothing was published to GitHub.

### 0.8.5.6 · local

- OBS Dashboard lists saved browser sources with preview, sensor/action, creation and last-opened times, plus copy, edit and delete actions.
- The tile editor opens beside an existing tile. Changes preview immediately and Cancel restores the state from when the editor opened.
- Connection details report sensor, action and debug availability with a help dialog. The dashboard overlay opens as a separate window on the primary display and switches between active and edit modes.
- Compiled locally and created a source ZIP. Tests were not run; measurement with seven or more OBS sources remains open.

### 0.8.5.5 · local

- Invalid request URLs now return HTTP 400. Request bodies are buffered up to 64 KiB and decoded once as UTF-8. No telemetry snapshot is built when there are no SSE clients.
- After SDK field changes, only affected profiles, defaults and tiles are removed. `display-settings.json.pre-sdk-fields-backup` is created first, and the UI reports the cleanup.
- Server instance IDs resolve lower revisions after a rebuilt settings file. Hit pulses use `data.sampleAt`; dashboard instruments are configured only at creation or when their profile changes, and offline tiles do not rebuild their DOM each frame.
- Typing in the instrument search no longer saves profiles; deliberate selection and OBS-link copying still save. Tab messages dismiss automatically; copying reports whether the address is local or from the current device and closes the menu.
- Search now consistently starts at two characters in the designer and tile editor. Unavailable actions are disabled; deleted OBS sources show a brief notice. Window options, OBS colors and reactivation use clearer labels. Fullscreen briefly explains mouse and touch menu access.
- Native language refresh runs only after a change. Seven-or-more OBS-source SSE behaviour was not measured as requested; regression tests were added but not run. Compiled locally, not published.

### 0.8.5.4 · local

- Overlay windows only remember the selection revision in their first stream frame. Only later selections are applied. Normal windows send no periodic presence; unregistering occurs when leaving overlay mode and still on pagehide.
- Presence retains its nine-second lifetime and 128-window limit. A one-shot expiry timer and scheduled notifications update all stream clients on registration, unregistering, reset and expiry. No presence timer remains without entries.
- Unknown old status-alias keys are cleaned during loading and profile updates; newly submitted aliases remain strictly validated. Missing readings, including lists, are safe. Immutable status options are cached by field ID and cleared for a new catalogue.
- Catalogue finding: DOOR_OPEN_STATE_OPENED = 1, DOOR_OPEN_STATE_CLOSED = 2. Open and Close for value 1 remain correct.
- Fractional digits stay visible; percentages show at least one decimal, such as 10.0%. Integer counts stay integral. Added behavioural status, alias, presence, selection revision and formatting tests, not run as requested.
- Removed the outdated local 0.8.5.2 guide and cleaned references. Optional whole-project formatting was not performed. Local compilation only, no publication.

## 0.8.5.3

- Tiles float over other tiles while moving. Invalid drop positions are marked; releasing there returns the tile to its original position. Grid snapping, docking and overlap validation on save remain enabled.
- Tab menu: Activate in overlay selects the tab in open overlay windows without changing the controlling dashboard. Disabled without a registered overlay. Windows send heartbeats; closed or interrupted sessions expire within nine seconds. With automatic selection enabled, manual selection lasts until the next role/situation change.
- Contextual DE/EN/FR state labels for lights, power, doors, locks, landing gear, boost, weapon readiness and atmosphere. Custom per-tile state aliases are edited in the right-click menu and also apply to that tile’s OBS source. Empty aliases restore default labels.
- Action buttons describe the next action using available status, such as Open/Close or Switch on/off. Unknown status uses Toggle. Action-only tiles retain their name with the command appended.
- Version 0.8.5.3. No tests run; local compilation only, no publication.

## 0.8.5.2

- Validation: corrected an outdated RSI fallback expectation in the colour test. All 53 application tests and native checks passed, as did the compiled EXE gRPC integration test and standalone startup without an external SDK.

- Additional 0.8.5.2 changes: Projekt 1492 in turquoise/green with a dark background and orange pulse is the default for new settings; existing colour selections are preserved. Design choices use buttons. Edit tile titles through Right-click → Change title in a small dialog.
- The open editor rebuilds action lists only when they change, preserving search, category and selection. Separate origin/tab reset markers ensure each tab clears its session and reloads once without deleting newly saved local values or losing the admin token.
- app/package.json is the single application version source for the web view, server, catalogue, SEA build and generated C# version file. Shared SettingsClient 403 retry; a reset counter prevents deleted passphrases being saved or connected after asynchronous decryption. Four-part versions remain supported; the published 0.8.5-beta is unchanged. Tests updated but not run; compiled locally only.

- Tile selection: All / Sensors / Actions buttons with filtered entry counts. Game actions reload periodically, including in an open dialog. Changing type resets the category; action search includes related sensor names and descriptions. Known sensor actions can be prepared offline; triggering still requires game permission.
- New 05 / Reset section with confirmation: remove settings, dashboards, sources, colours, saved passphrases and configuration backups; disable network access. Native browser data is cleared; other browser views reset on their next connection. Program files and project archives are preserved.
- Version 0.8.5.2 without the beta suffix. Local build only; no tests run and nothing published on GitHub.

- Fixes: tolerance for flush tile edges and legacy grid migration (1–10 columns); compatible sensor actions survive the Sensors filter. Settings, actions and dashboard launch renew expired UI tokens on HTTP 403 with exactly one retry. Disconnections clear the action list; successful native dashboard navigation rechecks hotkey registration.

## 0.8.5-beta

- “Reactivate overlay” in the system tray and under 04 / Dashboard. Its tooltip explains restoring the fullscreen menu; window-overlay help lists both routes. Manually or actor-hidden windows become visible and interactive again.
- Successful mobiGlas/Starmap actions triggered through SCDDB toggle configured dashboard overlays. Rejected actions do not. This is session-level coupling to external actions, not a telemetry-reported game state. In-game keys remain unobserved; OBS sources and ordinary interactive dashboards stay visible.
- Tile full-text search starts at two characters, including mid-word substrings (e.g. “freq” matches German “Herzfrequenz”), data paths, descriptions and action names.
- Three-way All / Sensors / Actions slider directly below categories. Category/element lists filter together; the old action-only checkbox is removed. Sensors retain compatible optional actions; standalone actions are selected directly.
- Design directly below the title: automatic / manual. Manufacturer list and custom colours appear only for manual selection. Both frame switches share one row.
- DE/EN/FR updated. New folder structure and adjusted SDK path preserved; personal settings remain under %LOCALAPPDATA%\SCDDB.

## 0.8.4-beta

- Tile settings: independent “Show frame” switches for dashboard/overlay and OBS. Turning a frame off removes the background, border, meter and history, leaving the name and value. Existing source URLs remain valid.
- “Use manufacturer design” selects the inspired palette of the currently reported vehicle manufacturer. Missing or unknown manufacturers retain the chosen fallback colours. Supported: RSI, Drake, Aegis, Anvil, Origin, MISC, Crusader and ARGO.
- Text and tile contents scale with dimensions and text length, including resized OBS sources; removed the former fixed font-size cap.
- Fixed unwanted mouse passthrough with click-through disabled: interactive windows retain a practically invisible input surface (alpha 1/255) even at 100 % background transparency. Drag operations end cleanly on focus/capture loss; unchanged native window styles are no longer repeatedly written.
- Discord link and small linked Projekt1492 logo in SCDDB and the READMEs. Replaced the previous “by” attribution in maintained files; the project logo is bundled locally.
- Rechecked current SDK schema, events and action API: no transmitted mobiGlas-open state. Menu suppression and the manual shortcut remain available.

## 0.8.3-beta

- New tabs start with an empty, subtle dot grid instead of 4 × 4 placeholders. Add tiles with + or right-click; unlocked tabs show tile dimensions in grid units.
- Per-tile switch to hide missing readings in overlays. Click-through mode hides action buttons.
- Window overlay: configurable global Windows shortcut, default Ctrl + Shift + #. Only overlay windows are toggled; matching shortcuts toggle multiple overlays together.
- Tab menu: automatic activation for FPS, pilot, turret, crew, passenger, mining, salvage, scanning and quantum navigation. Enable automatic tab selection per window. Specialised operator modes take priority; unmatched contexts keep the current tab.
- The reported pause-menu state temporarily hides overlays and passes input through. The current SDK does not expose a mobiGlas-open state; use the shortcut for that.
- Existing tabs, tiles and profiles are preserved. Documentation and Windows packages include DE/EN/FR READMEs and changelogs.

- Reorganised the German, English and French READMEs around dashboards, game overlays and multiple windows; presented OBS browser sources as a handy companion for streamers.
- Removed outdated grid descriptions and duplicated feature summaries; aligned instructions, system requirements and documentation links across languages.

- The existing 0.8.2-beta Windows ZIP previously received updated READMEs and changelogs with unchanged application binaries.

## 0.8.2-beta

- Fixed dashboard mouse input using a composed native WebView2 surface instead of global colour-key transparency.
- Window overlay in each header stores independent transparency, on-top and click-through settings.
- Transparency is a switch; its slider appears only when enabled, including in 04 / Dashboard.
- The main window provides new-window defaults and a restore-interaction button.
- Legacy global click-through/on-top flags no longer affect every window. Tabs, profiles and OBS links remain intact.
- On-top uses one independent native window with no separate background window.
- Windows 10 version 1903 or later / Windows 11; WebView2 WPF DLL included in the ZIP.
- 31 automated tests plus native checks; two simultaneous Windows dashboards verified with real mouse input.

## 0.8.1-beta

- Background transparency slider in 04 / Dashboard, from 0 to 100 percent; text and tiles retain their own appearance.
- Optional always-on-top native Windows dashboard windows.
- Passive overlay mode: borderless, no focus acquisition, mouse clicks pass to underlying windows, even underneath visible tiles.
- Hide menus, grid dots and editing handles in passive mode. Return to editing through the main window or system tray → Open.
- Centrally persisted settings apply live to every dashboard window; existing tabs, profiles and OBS source links remain intact.
- Three-language instructions for enabling Game Telemetry Actions and combining vehicle.state.lightsEnabled with v_lights.
- Updated German, English and French README, changelog and overlay documentation.

## 0.8.0-rc1

- Free tile layout with a 10–100 px dotted grid, move and resize handles, docking, collision prevention and tab locking.
- Game-provided actions as tiles and compatible sensor/action bindings generated from the external SDK.
- Global manufacturer/faction theme selection, independent tile palettes.
- Multiple application windows sharing dashboard tabs.
- Existing settings and source IDs preserved with a backup.

## Earlier versions (summary)

- **0.7.4-beta:** Startup GitHub update check, download notice, named shared dashboard tabs, tab context menus, adaptive tab selector and per-tab grids with settings migration.
- **0.7.3-beta:** Auto-hidden fullscreen toolbar; collapsed setup sections and reorganised streaming settings; web quit button removed.
- **0.7.2-beta:** QR links open the dashboard directly; pairing cookie and access-parameter handling improved.
- **0.7.1-beta:** Explicit opt-in private LAN access with local QR generation and revocation; shared editing; gRPC dependency updated to 1.14.7.
- **0.7.0-beta:** Windows beta ZIP and application source/build tools published; external SDK and generated catalogues excluded from Git.
- **0.6.0-alpha:** Renamed SCDDB; stable live OBS sources, DE/EN/FR, browser/native dashboard, responsive tiles and settings migration.
- **0.5.0-alpha:** Centred overlay values, larger titles, optional 60-second history, live transparency settings; branding removed from OBS instruments.
- **0.4.0-alpha:** PayPal donation button, WebView2 application window, tray support and close/keep-running choice.
- **0.3.0-alpha:** SC2OBS branding, logo, icons and trademark notice.
- **0.2.0-alpha:** Standalone app, complete instrument catalogue, categories/search, preview and OBS links, manufacturer palettes and manual colours.
- **0.1.0-alpha:** Initial status instruments, local telemetry, protected passphrase storage and Windows ZIP.

For the detailed historical entries before 0.8.0, see the [original German changelog](CHANGELOG.md).

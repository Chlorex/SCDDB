# SCDDB · aktueller Quellbuild

Die Programmversion wird aus app/package.json gelesen. Der aktuelle Stand verwendet das externe Star Citizen SDK 5.0.5. SDK-Dateien, erzeugte CIG-Kataloge, Abhängigkeiten, persönliche Einstellungen und Zugangsdaten gehören nicht ins Git-Repository.

SCDDB_SDK_DIR kann auf den SDK-Wurzelordner zeigen. Ohne diese Variable wird ../starcitizen-sdk-sc-5.0.5 neben dem Repository Quellcode verwendet. Benötigt werden Node.js 24.24.0, die Abhängigkeiten aus app/package.json und app/tools/release-builder/package.json, der WebView2-Cache sowie csc.exe aus .NET Framework 4.x. node tools/build-windows.mjs erzeugt den Windows-Build in dist/SCDDB-<Version>-win-x64; der Start aus dem Quellcode erfolgt mit npm --prefix app start.

Die neue Gesamtansicht für OBS liegt unter /obs-overlay. Die SDK-Umstellung verändert weder das Schema sc.game.telemetry.v1 noch den Verbindungsalgorithmus. Historische lokale Buildberichte bleiben unter docs/local-build-*.md erhalten. Aktuelle Prüfungen und offene Punkte stehen in Aufgaben.md außerhalb des Repositorys.

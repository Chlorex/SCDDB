# Änderungsprotokoll

## 0.8.7

Version 0.8.7 bündelt die Verbesserungen an Dashboard, transparentem Fenster-Overlay und OBS-Browserquellen. Die OBS-Einstellungen enthalten jetzt auch die Gesamtansicht des Overlays. 191 Aktoren sind dreisprachig übersetzt und durchsuchbar. Warnungen können ausgeblendete Overlay-Kacheln fünf Sekunden hervorheben. Der externe Hotkey-Helper lässt sich mit SCDDB_HOTKEY_MODE=legacy auf das bisherige Verfahren zurückschalten. SDK 5.0.5 wird verwendet. Für das Fenster-Overlay randlosen Fenstermodus und gleiche Rechteebene verwenden. Die zuverlässige Tastenerkennung in Star Citizen bleibt praktisch zu prüfen.

## 0.8.7-002

Aktorübersetzungen in drei Sprachen, Elementinfo im Kachelmenü, zusammengeführte OBS-Einstellungen, rückschaltbarer externer Hotkey-Helper und fünfsekündige Warnanzeige ausgeblendeter Overlay-Kacheln.

## 0.8.7-001 · SDK 5.0.5 und gesamtes Overlay in OBS

Unter OBS-Einstellungen steht eine transparente OBS-Browseransicht für das gesamte Overlay bereit. Den festen Link kopieren und in OBS als Browserquelle mit der gewünschten Szenenauflösung einfügen, beispielsweise 1920 × 1080. Kacheln, Positionen, Größen, Farben, Transparenz, Verläufe und Warnungen werden laufend übernommen. Die Quelle hat keine Bediengriffe und löst keine Spielaktionen aus. Die Sichtbarkeit lässt sich separat schalten; optional folgt OBS dem Hotkey eines geöffneten Overlay-Fensters. Standardmäßig folgt die Quelle dem aktiven Overlay-Tab; alternativ lässt sich ein bestimmtes Dashboard auswählen. SDK-Pfade und Build-Metadaten verwenden jetzt 5.0.5. Das Telemetrieschema bleibt unverändert.


## 0.8.6-010

Wertgrenzen wirken nur im separaten Overlay. Eine optionale Vollbild-Warnung zieht einen roten Rahmen in einer Sekunde vom Rand der Overlay-Ansicht zur auslösenden Kachel. Standard bleibt der lokale Kachelimpuls.


## 0.8.6-009 · Überprüfung der Darstellung und Stabilität

Zahlenumrechnung und einstellbare Nachkommastellen vereinheitlicht. Verläufe behalten längere Zeiträume und zeigen Datenlücken. Aktoren bleiben während einer Anfrage gesperrt. Dialoge, Rastermenü und Zustandsauswahl bedienbarer gestaltet. Ressourcen beim Seitenwechsel freigegeben und wiederholte Layout-/Dateiarbeit reduziert. Die Aufträge zur reinen Overlay-Wertbereichsfilterung und zur Vollbildwarnung bleiben für 0.8.6-010 offen.


## 0.8.6-008-Test

Automatische Tab-Auswahl nach Bewegung, Crew-Rolle und Bedienmodus. Beim Verschieben zeigen vier Abstände den Platz bis zum Rasterrand in Pixeln. Die Bearbeitung bleibt bei kurzzeitigem Fokusverlust aktiv. Browserstart, Designauswahl und übersetzte Abschnittstitel im Hauptfenster korrigiert.

[Deutsch](CHANGELOG.md) · [English](CHANGELOG.en.md) · [Français](CHANGELOG.fr.md)

## Noch nicht veröffentlicht

### Zwischenversionen 0.8.6-001 bis 0.8.6-007

Die fehlenden Abschnitte wurden aus Aufgaben.md und README.md ergänzt. 0.8.6-001 enthält Wiederherstellung, Undo/Redo, Ladehinweise und Telemetriealter. 0.8.6 beschreibt Kacheldarstellung, Dashboard-Werkzeuge, OBS-Quellen und lokale Aufnahme. 0.8.6-002 dokumentiert Overlay-Einstellungen und Darstellung. 0.8.6-003 dokumentiert das Dashboard im Hauptfenster und zusätzliche Kacheldarstellungen. 0.8.6-004 bis 0.8.6-007 dokumentieren Raster und Werkzeugleiste, Aktor-/Overlay-Anpassungen, Tracking des Projektstands und Fehlerbehebungen bei Dialogen, Warnimpulsen und Verschieben.


### 0.8.6-003 · local

Das Dashboard öffnet als Ansicht im SCDDB-Hauptfenster; Browseransichten bleiben möglich. „Dashboard anpassen“ und „Dashboard schließen“ erscheinen nur nativ. Overlay-Schließen verwendet einen eigenen Befehl und schließt niemals das Dashboard. Drei neue farbschemaabhängige Formen (Ring, Doppelring, Radial-Achteck) bieten einen optional mittigen Wert und beidseitigen Aufbau am Rand. Favoriten-/Zuletzt-verwendet-Filter entfernt. Das Overlay hat einen transparenten Hintergrund; Raster und ausgeblendete Kacheln erscheinen nur im editierbaren Modus. „Anklickbar“ heißt jetzt „Editierbar“. Hauptlogo: logo_scddb.png; Projektlink-Logo: logo_projekt1492.png mit 64 × 64 px. Keine Tests ausgeführt; keine Veröffentlichung.


### 0.8.6-002 · local

Organisatorischer Umzug: aktueller Quellcode liegt jetzt unter `Quellcode/`; SDK-Standardpfad, aktuelles Bereitstellungsskript und Backup-Einstieg angepasst. Keine Versionsänderung oder Veröffentlichung.

Overlay-Einstellungen sind im Dashboard über „Overlay anpassen“ direkt schaltbar und wirken nur auf das Overlay: Vollbild, Vordergrund, Anklickbarkeit und Sperre. Rahmen, Farben, Transparenz und weitere Kacheleinstellungen werden auch bei Aktor-Kacheln laufend übernommen. Das Overlay-Menü ist auf Kachel hinzufügen, Raster, Overlay anpassen/schließen und Tabs reduziert. Datenratenstatistik und Datenalter werden nicht mehr angezeigt. Fehlende Verbindung/Passphrase erscheinen rot im Header; Klick öffnet die Passphrase-Eingabe. Die Passphrase gilt für die aktuelle Sitzung. Neues Projekt-1492-Logo auf der Hauptseite mit 180 × 180 px. Keine Anwendungs- oder Desktop-Tests ausgeführt.


### 0.8.6-001 · local

- Wiederherstellung zielt auf den Ursprungstab bzw. legt einen neuen Tab an; Abfrage nennt das Ziel. Profil-IDs und aktueller OBS-Status bleiben erhalten, belegte und gesperrte Daten werden geschützt. Undo/Redo ändert nur die betroffene Geometrie/Kachel und bewahrt spätere Titel-, Farb-, Sperr- und Tabänderungen. Ladehinweise bleiben flüchtig, ungültige Dateien werden mit benanntem Backup gemeldet. Datenalter nutzt lokale Empfangszeit (1–2 Sekunden), Kurven und Warnzustände bleiben bei unabhängigen Einstellungen erhalten. Touch-Toleranz, Klickunterdrückung, stabile OBS-Gruppen, übersetzte Mehrfachanzeigen und Rendering/Datenratenmessung korrigiert. Gespeicherte OBS-Links bleiben nach Kachellöschung erhalten.


### 0.8.6 · local

Im Kachel-Rechtsklickmenü unter **Einstellungen → Darstellung und Warnungen** stehen kompakter Text, Rundinstrument, Halbkreis, vertikaler Balken, Funkenlinie und Mehrfachanzeige bereit. Titel und Wert sind getrennt skalierbar. Der Verlauf reicht von 10 bis 600 Sekunden; Warnschwellen verwenden Hysterese und Ruhezeit. Datenalter und fehlende Werte werden je Kachel angezeigt.

Die Dashboard-Werkzeugleiste bietet Vorlagen für Mining, Salvage und Kampf aus tatsächlich vorhandenen Katalogfeldern, Tab-Import/-Export, Layout-Sicherungen und Rückgängig/Wiederholen. Mehrfachauswahl per Schalter oder Umschalt-Klick ermöglicht Ausrichten, Verteilen und gemeinsame Rasterschritte. Ungültige Überlappungen werden vollständig abgelehnt. Im Tablet-Modus sind Griffe größer; langes Berühren öffnet das Kachelmenü.

Favoriten und zuletzt verwendete Elemente befinden sich im Kacheleditor. Aktoren werden als verfügbar bzw. nicht verfügbar gekennzeichnet. Die OBS-Kacheln lassen sich suchen, gruppieren und nach Name oder Erstellzeit sortieren. OBS-Browserquellen bleiben ein praktischer Helfer für Streamer und verwenden dieselben Kacheldarstellungen.

**Aufnahme starten/beenden** speichert eigene Telemetrie lokal als JSON. **Aufnahme laden** spielt sie im aktuellen Dashboard ab; Spielaktionen sind während der Wiedergabe gesperrt. Die Anzeige nennt Datenrate und Alter des letzten Frames. Es findet kein Upload der Aufnahme statt.

Grenzen: Rückgängig/Wiederholen umfasst 20 Geometrie-/Kachelschritte je Tab bis zum Dienstneustart; bis zu 20 Layout-Sicherungen bleiben lokal erhalten. Aufnahmen werden mit höchstens zwei Samples pro Sekunde gespeichert und bei 7.200 Frames oder ungefähr 20 MiB automatisch abgeschlossen. Vorlagen erfinden keine fehlenden SDK-Felder. Warnungen sind visuell. Echtspiel-, OBS-Dauerlast- und reale Tablet-Tests stehen noch aus.



### 0.8.5.7-005 · local

- OBS-Löschen fragt vorab nach. Overlay übernimmt Design und Sprache ohne eigene Auswahl. Dashboard- und Overlay-Tab-Sperren werden getrennt gespeichert. Mehrfenster-Schalter entfernt; je ein Dashboard und Overlay bleiben verfügbar.
- Tests not run / nicht ausgeführt / non exécutés. Keine Veröffentlichung.


### 0.8.5.7-004 · local

- OBS-Vorschauen teilen sich einen Datenstrom statt HTTP-Verbindungen je iframe zu belegen. Button-Handler werden vor dem Laden angebunden. Beim Beenden wird die Webansicht vor dem Dienst verborgen und gestoppt.
- Tests not run / nicht ausgeführt / non exécutés. Keine Veröffentlichung.


### 0.8.5.7-003 · local

- OBS-Buttons und WebView2-Navigation repariert; Reconnect/Shutdown, Update-Body, Sequenzen und Rasterkapazität abgesichert. QR-Codes, Layoutsignatur, Farbrad und Enum-Texte gecacht/optimiert; Demo-, Auto-Save-, Passphrase- und Aktorhinweise ergänzt.
- Tests: non exécutés / not run / nicht ausgeführt. GitHub: keine Veröffentlichung.


### 0.8.5.7-002 · local

- Drei getrennte Fensterrollen: SCDDB mit OBS-Kacheln, Dashboard und Overlay. Dashboard und Overlay werden jeweils wiederverwendet. OBS-Stylesheet ausgeliefert; Bearbeiten verwendet einen direkten Link, Löschen den gemeinsamen autorisierten SettingsClient mit einmaliger 403-Wiederholung. Lokal kompiliert; keine Tests und keine Veröffentlichung.

### 0.8.5.7 · lokal

- OBS-Dashboard heißt jetzt OBS-Kacheln. Zurück und Dashboard öffnen sind direkte Navigationslinks; der alte Pfad bleibt als Alias verfügbar.
- Overlay-Modus und Overlay-Schließen sind auch im normalen Dashboard sichtbar. Overlay-Fenster starten im Bearbeitungsmodus mit sichtbarem Menü.
- Fensteroptionen enthalten jetzt einen Schalter für Raster-Punkte. Punkte werden im Overlay-Aktivmodus immer ausgeblendet und im Bearbeitungsmodus gemäß Fenstereinstellung angezeigt.
- Die drei Hauptschaltflächen in SCDDB verwenden dasselbe Button-Design. Overlay-Einstellungen einschließlich Raster-Punkten bleiben direkt aus dem Dashboard aufrufbar.
- Windows-Programm lokal kompiliert und installiert; Quellcode-ZIP und Dokumentation aktualisiert. Tests nicht ausgeführt, keine GitHub-Veröffentlichung.

### 0.8.5.6 · lokal

- OBS-Dashboard listet gespeicherte OBS-Quellen mit Vorschau, Sensor/Aktor, Erstellzeit, letzter Öffnung sowie Kopier-, Bearbeiten- und Löschen-Aktion.
- Kacheleditor öffnet seitlich neben vorhandenen Kacheln; Änderungen werden direkt vorgeschaut und lassen sich mit Abbrechen bis zum Öffnen zurücksetzen.
- Verbindungsdetails zeigen Sensor-, Aktor- und Debug-Verfügbarkeit samt Hilfehinweis. Dashboard-Overlay kann als eigenes Fenster auf dem primären Bildschirm geöffnet und zwischen Aktiv- und Bearbeitungsmodus geschaltet werden.
- Lokal kompiliert und Quellcode-ZIP erstellt. Tests nicht ausgeführt; die Messung mit mindestens sieben OBS-Quellen bleibt offen.

### 0.8.5.5 · lokal

- Ungültige Request-URLs liefern HTTP 400; Request-Bodies werden bis 64 KiB gepuffert und erst danach gemeinsam als UTF-8 dekodiert. Bei keinem SSE-Client wird kein Telemetrie-Snapshot erzeugt.
- Nach SDK-Feldänderungen werden nur betroffene Profile, Standardzuordnungen und Kacheln aus den Einstellungen entfernt. Vorher wird `display-settings.json.pre-sdk-fields-backup` angelegt; die Oberfläche meldet die Bereinigung.
- Server-Instanzkennungen lösen niedrigere Revisionen nach einem Neuaufbau korrekt auf. Trefferimpulse nutzen `data.sampleAt`; Dashboard-Kacheln konfigurieren Instrumente nur beim Aufbau oder bei Profiländerung, und Offline-Kacheln bauen ihr DOM nicht erneut pro Frame auf.
- Die Instrumentensuche speichert beim Tippen keine Profile; eine bewusste Auswahl oder das Kopieren eines OBS-Links speichert weiterhin. Tab-Meldungen blenden sich aus; Link-Kopieren meldet, ob die Adresse lokal oder vom aktuellen Gerät stammt und schließt das Menü.
- Suche ab zwei Zeichen in Designer und Kacheleditor vereinheitlicht. Nicht verfügbare Aktoren sind deaktiviert; gelöschte OBS-Quellen zeigen einen knappen Hinweis. Fensteroptionen, OBS-Farben und Reaktivierung sind eindeutiger benannt. Vollbild zeigt kurz einen Maus-/Touch-Hinweis.
- Native Sprache wird nur bei Änderung aktualisiert. SSE-Verhalten mit sieben oder mehr OBS-Quellen wurde auf ausdrückliche Anweisung nicht gemessen; Tests wurden ergänzt, aber nicht ausgeführt. Lokal kompiliert, keine Veröffentlichung.

### 0.8.5.4 · lokal

- Overlay-Fenster merken sich beim ersten Datenstrom-Eintrag lediglich die Auswahlrevision. Nur später entstandene Auswahlen werden angewendet. Normale Fenster senden keine regelmäßige Presence; eine Abmeldung erfolgt beim Verlassen des Overlay-Modus und weiterhin beim Schließen.
- Presence-Einträge behalten neun Sekunden Laufzeit und maximal 128 Fenster. Ein einmaliger Ablauf-Timer und geplante Benachrichtigungen aktualisieren alle Strom-Clients beim Anmelden, Abmelden, Reset und Ablauf; ohne Einträge bleibt kein Presence-Timer aktiv.
- Alte unbekannte Status-Alias-Schlüssel werden beim Laden und bei Profil-Updates bereinigt; neu eingesandte Alias-Sätze bleiben streng geprüft. Fehlende Messwerte einschließlich Listen werfen keinen Fehler. Statusoptionen werden unveränderlich je Feld-ID zwischengespeichert und bei neuem Katalog geleert.
- Katalogbefund: DOOR_OPEN_STATE_OPENED = 1, DOOR_OPEN_STATE_CLOSED = 2. „Offen“ und „Schließen“ bei Wert 1 bleiben deshalb korrekt.
- Nachkommastellen bleiben sichtbar; Prozentwerte zeigen mindestens eine Stelle, etwa 10,0 %. Ganzzahlige Anzahlen bleiben ganzzahlig. Neue Verhaltenstests für Status, Aliase, Presence, Auswahlrevisionen und Zahlenformatierung ergänzt, auf Anweisung nicht ausgeführt.
- Veraltete lokale Anleitung 0.8.5.2 entfernt, Verweise bereinigt. Optionale Gesamtformatierung nicht vorgenommen. Nur lokale Kompilierung, keine Veröffentlichung.

## 0.8.5.3

- Kacheln schweben beim Verschieben über anderen Kacheln. Ungültige Ablageflächen sind markiert; beim Loslassen kehrt die Kachel an den ursprünglichen Platz zurück. Raster, Andocken und Überlappungsschutz beim Speichern bleiben erhalten.
- Tab-Menü: „Im Overlay aktivieren“ wählt den Tab in geöffneten Overlay-Fenstern, ohne das bedienende Dashboard umzuschalten. Ohne angemeldetes Overlay ist die Option deaktiviert. Fenster melden sich regelmäßig; geschlossene oder abgebrochene Sitzungen verfallen spätestens nach neun Sekunden. Die manuelle Auswahl gilt bei automatischer Tab-Wahl bis zum nächsten Rollen-/Situationswechsel.
- Kontextbezogene Statusnamen in DE/EN/FR, unter anderem Licht, Energie, Türen, Verriegelung, Fahrwerk, Boost, Waffenbereitschaft und Atmosphäre. Eigene Status-Aliase werden über das Kachel-Rechtsklickmenü bearbeitet, je Kachel gespeichert und auch in ihrer OBS-Quelle verwendet. Ein leerer Alias verwendet wieder die Standardbezeichnung.
- Aktor-Buttons benennen die nächste Aktion anhand des verfügbaren Status, zum Beispiel Öffnen/Schließen oder Einschalten/Ausschalten. Bei unbekanntem Status wird „Umschalten“ verwendet. Auch reine Aktor-Kacheln behalten ihren Namen und zeigen die Aktion ergänzend an.
- Version 0.8.5.3. Keine Tests ausgeführt; nur lokal kompiliert, keine Veröffentlichung.

## 0.8.5.2

- Nachprüfung: Veraltete RSI-Fallback-Erwartung im Farbtest korrigiert. Alle 53 Anwendungstests und nativen Prüfungen erfolgreich; zusätzlich gRPC-Integrationstest der kompilierten EXE und eigenständiger Start ohne externes SDK bestanden.

- Ergänzung 0.8.5.2: „Projekt 1492“ in Türkis/Grün mit dunklem Hintergrund und orangefarbenem Impuls als Standard für neue Einstellungen; bestehende Farbauswahlen bleiben erhalten. Designwahl als Buttons. Kacheltitel werden über Rechtsklick → Titel ändern in einem kleinen Dialog bearbeitet.
- Aktorenlisten werden nur bei tatsächlichen Änderungen im offenen Dialog neu aufgebaut; Suche, Kategorie und ausgewählte Einträge bleiben erhalten. Reset-Marker sind getrennt für Origin und Browser-Tab, damit jeder Tab einmal aufräumt und neu lädt, ohne neue lokale Werte zu löschen oder das Admin-Token zu verlieren.
- app/package.json ist die einzige Quelle der Anwendungsversionsnummer. Webansicht, Server, Katalog, SEA-Build und generierte C#-Versionsdatei leiten sie daraus ab. Gemeinsame 403-Wiederholung im SettingsClient; Reset-Zähler verhindert das Zurückschreiben und Verbinden inzwischen gelöschter Passphrasen. Vierstellige Versionen bleiben unterstützt; die bereits veröffentlichte 0.8.5-beta bleibt unverändert. Tests angepasst, aber nicht ausgeführt; nur lokal kompiliert.

- Kachelauswahl: Alles / Sensoren / Aktoren als Buttons mit gefilterten Eintragszahlen. Aktoren werden regelmäßig vom Spiel nachgeladen und im offenen Dialog aktualisiert. Der Typwechsel setzt die Kategorie zurück; die Aktorensuche berücksichtigt zugehörige Sensornamen und Beschreibungen. Bekannte Sensor-Aktionen lassen sich ohne Verbindung vorbereiten; zum Auslösen ist weiterhin die Freigabe des Spiels nötig.
- Neuer Abschnitt 05 / Reset mit Bestätigung: Einstellungen, Dashboards, Quellen, Farben, Passphrasen und Konfigurationssicherungen löschen; Netzwerkzugriff beenden. Native Browserdaten werden geleert, weitere Browseransichten beim nächsten Verbinden zurückgesetzt. Programmdateien und Projektarchive bleiben erhalten.
- Version 0.8.5.2 ohne Beta-Zusatz. Nur lokaler Build; keine Tests ausgeführt und nichts auf GitHub veröffentlicht.

- Fehlerkorrekturen: Toleranz für bündige Kachelkanten und Migration alter Raster (1–10 Spalten); passende Sensor-Aktionen bleiben im Sensorenfilter erhalten. Einstellungen, Aktoren und Dashboard-Start erneuern abgelaufene UI-Token bei HTTP 403 mit genau einem Wiederholungsversuch. Verbindungsabbrüche leeren die Aktorenliste; nach erfolgreichem Laden des nativen Dashboards wird die Hotkey-Registrierung erneut geprüft.

## 0.8.5-beta

- „Overlay reaktivieren“ im Systemtray und unter 04 / Dashboard. Der Mouseover erklärt die Wiederherstellung des Vollbild-Menüs; der Fenster-Overlay-Dialog nennt beide Wege. Auch manuell oder durch Aktoren verborgene Fenster werden wieder sichtbar und bedienbar.
- Erfolgreiche, über SCDDB ausgelöste mobiGlas-/Starmap-Aktionen schalten die Sichtbarkeit konfigurierter Dashboard-Overlays um. Abgelehnte Aktionen verändern sie nicht. Dies ist eine sitzungsbezogene Kopplung an externe Aktoren, kein ausgelesener Spielzustand. Ingame-Tasten bleiben unbeobachtet; OBS-Quellen und gewöhnliche interaktive Dashboards werden nicht automatisch verborgen.
- Kachelauswahl mit Volltextsuche ab zwei Zeichen, auch mitten im Wort (z. B. „freq“ → Herzfrequenz), in Datenpfaden, Beschreibungen und Aktornamen.
- Dreifach-Schieber Alles / Sensoren / Aktoren direkt unter Kategorien. Kategorie- und Elementlisten werden gemeinsam gefiltert; die bisherige Checkbox für reine Aktoren entfällt. Sensoren behalten passende optionale Aktoren, eigenständige Aktoren lassen sich direkt auswählen.
- Design direkt unter Titel: Automatik / manuelle Auswahl. Herstellerliste und eigene Farben erscheinen nur bei manueller Auswahl. Beide Rahmen-Schalter stehen gemeinsam in einer Zeile.
- DE/EN/FR aktualisiert. Die neue Ordnerstruktur und die angepasste SDK-Pfadkonfiguration bleiben erhalten; persönliche Einstellungen bleiben unter %LOCALAPPDATA%\SCDDB.

## 0.8.4-beta

- Kachelmenü: „Rahmen anzeigen“ getrennt für Dashboard/Overlay und OBS. Ausgeschaltet werden Hintergrund, Umrandung, Balken und Verlauf ausgeblendet; Name und Wert bleiben sichtbar. Bestehende Quellen behalten ihren Link.
- „Hersteller-Design verwenden“ nutzt das inspirierte Farbprofil des aktuell gemeldeten Fahrzeugherstellers. Bei fehlendem oder unbekanntem Hersteller gilt die eigene Farbauswahl. Unterstützt: RSI, Drake, Aegis, Anvil, Origin, MISC, Crusader und ARGO.
- Schrift und Kachelinhalt skalieren mit Größe und Textlänge, auch bei veränderten OBS-Quellabmessungen. Die frühere maximale Schriftgröße entfällt.
- Mausdurchgriff bei ausgeschaltetem Durchklickmodus korrigiert: Ein interaktives Fenster behält selbst bei 100 % gewählter Hintergrundtransparenz eine praktisch unsichtbare Eingabefläche (Alpha 1/255). Ziehaktionen werden bei Fokus- oder Capture-Verlust sauber beendet; unveränderte native Fensterstile werden nicht laufend neu gesetzt.
- Discord-Link sowie kleines Projekt1492-Logo mit Website-Link in SCDDB und den READMEs. Alte „by“-Zuordnung in gepflegten Dateien ersetzt; das Projektlogo wird lokal mitgeliefert.
- mobiGlas erneut in aktuellem SDK-Schema, Ereignissen und Aktionsschnittstelle geprüft: kein übertragener Öffnungszustand vorhanden. Menü-Ausblendung und manuelles Tastenkürzel bleiben verfügbar.

## 0.8.3-beta

- Neue Tabs starten mit einem leeren, dezenten Punktraster ohne 4 × 4 Platzhalter. Kacheln werden über + oder Rechtsklick hinzugefügt; entsperrte Tabs zeigen die Kachelgröße in Rastereinheiten.
- Pro Kachel: Schalter zum Ausblenden im Overlay bei fehlenden Daten. Im Durchklickmodus werden Aktor-Buttons ausgeblendet.
- Fenster-Overlay: änderbare globale Windows-Tastenkombination, standardmäßig Strg + Umschalt + #. Sie schaltet nur Overlay-Fenster; gleiche Kombinationen schalten mehrere Overlays gemeinsam.
- Tab-Menü: automatische Aktivierung für FPS, Pilot, Turm, Besatzungsstation, Passagier, Mining, Salvage, Scannen und Quantum-Navigation. Pro Fenster über „Automatische Tab-Auswahl“ aktivierbar. Spezialisierte Bedienmodi haben Vorrang; ohne passende Zuordnung bleibt der aktuelle Tab ausgewählt.
- Beim gemeldeten Pausenmenü wird das Overlay vorübergehend unsichtbar und lässt Eingaben durch. Der aktuelle SDK-Stand liefert keinen mobiGlas-Öffnungszustand; dafür die Tastenkombination verwenden.
- Bestehende Tabs, Kacheln und Profile bleiben erhalten. Dokumentation und Windows-Paket enthalten README und Changelog in DE/EN/FR.

- README auf Deutsch, Englisch und Französisch neu gegliedert: Dashboard, Spiel-Overlay und Mehrfenster-Nutzung stehen im Mittelpunkt; OBS-Browserquellen werden als praktischer Helfer für Streamer vorgestellt.
- Veraltete Rasterangaben und doppelte Funktionsbeschreibungen entfernt; Anleitungen, Systemvoraussetzungen und Dokumentationslinks sprachlich angeglichen.

- Das bestehende Windows-ZIP 0.8.2-beta erhielt zuvor aktualisierte READMEs und Changelogs bei unveränderten Programmdateien.

## 0.8.2-beta

- Dashboard-Mausbedienung repariert: zusammengesetzte native WebView2-Darstellung statt globaler Farbausblendung.
- Fenster-Overlay im Header: Hintergrundtransparenz, Vordergrund und Durchklicken unabhängig je Fenster gespeichert.
- Transparenz als Schalter; Regler nur bei eingeschalteter Option, auch unter 04 / Dashboard.
- Hauptfenster enthält Standards für neue Fenster und eine Schaltfläche zur Wiederherstellung der Interaktion.
- Alte globale Durchklick-/Vordergrundwerte wirken nicht mehr auf alle Fenster. Tabs, Profile und OBS-Links bleiben erhalten.
- Vordergrund mit einem eigenständigen nativen Fenster ohne separaten Hintergrund verwaltet.
- Windows 10 ab Version 1903 / Windows 11; neue WebView2-WPF-DLL im ZIP enthalten.
- 31 automatisierte Tests und native Prüfungen, zwei parallele Windows-Dashboards mit echten Mausaktionen geprüft.

## 0.8.1-beta

- Neuer Regler in 04 / Dashboard: 0–100 % Hintergrundtransparenz; Kacheln und Schrift behalten ihre eigene Darstellung.
- Windows-Dashboardfenster optional im Vordergrund halten.
- Passiver Overlay-Modus: rahmenlos, ohne Fokusübernahme, Mausklicks an darunterliegende Fenster durchreichen, auch unter sichtbaren Kacheln.
- Im passiven Modus Menüs, Raster und Bearbeitungsanfasser ausblenden; Rückkehr zur Bearbeitung über das Hauptfenster oder Systemtray → Öffnen.
- Einstellungen zentral speichern und live in allen Dashboardfenstern übernehmen. Bestehende Tabs, Profile und OBS-Links bleiben erhalten.
- Dreisprachige Anleitung für Game Telemetry Actions und eine kombinierte Beleuchtungs-Kachel mit vehicle.state.lightsEnabled / v_lights.
- README, Änderungsprotokoll und neue Overlay-Dokumentation auf Deutsch, Englisch und Französisch.

## 0.8.0-rc1

- Freies Kachellayout mit 10–100 px Punktraster, Verschieben, Skalieren, Andocken, Kollisionsschutz und Tab-Sperre.
- Vom Spiel gelistete Aktoren als Kacheln sowie passende Sensor-Aktor-Verbindungen aus dem externen SDK.
- Globale Hersteller-/Fraktions-Farbwahl; individuelle Kachelfarben bleiben unabhängig.
- Mehrere Dashboard-Anwendungsfenster mit gemeinsamen Tabs.
- Bestehende Einstellungen und Quellen-IDs mit Sicherung übernommen.

## 0.7.4-beta

- Update-Prüfung beim Start über die öffentliche GitHub-Releases-API, einschließlich Beta-Versionen.
- Update-Dialog mit Download-Link; nach Später bleibt Update verfügbar direkt hinter der Versionsnummer verlinkt. Keine automatische Installation.
- Mehrere benannte Dashboard-Tabs, geräteübergreifend gespeichert; Auswahl je geöffnetem Gerät unabhängig.
- Plus-Schaltfläche und Tab-Leiste, bei Platzmangel automatische Dropdown-Auswahl.
- Kontextmenü zum Umbenennen, Löschen, Duplizieren und Umordnen sowie Kopieren eines direkten Tab-Links.
- Pro Tab unabhängiges Raster mit 1–10 Zeilen und Spalten.
- Bestehendes Dashboard samt Quellen-IDs, Farben und Sperren wird mit Sicherung der alten Einstellungsdatei übernommen.

## 0.7.3-beta

- Dashboard-Menü im Vollbild automatisch ausgeblendet; am oberen Bildschirmrand per Cursor einblendbar, zusätzlich über Tastatur oder Antippen erreichbar. Funktioniert im Browser- und nativen Vollbildmodus.
- Einrichtung mit standardmäßig eingeklappten Bereichen: 01 / VERBINDUNG zu Star Citizen, 02 / LAN / DASHBOARD und 03 / Streaming Overlay.
- OBS-Link und Vorschau sowie Overlay-Farben als eigene einklappbare Unterpunkte 03.1 und 03.2.
- Beenden-Button aus der Weboberfläche entfernt; Beenden über Fenster oder Systemtray bleibt möglich.
- Neue Beschriftungen in Deutsch, Englisch und Französisch.

## 0.7.2-beta

- QR-Zugangslink öffnet das Dashboard unmittelbar, ohne vorgeschaltete HTTP-Weiterleitung.
- Sitzungscookie für den Einstieg aus QR-Scanner-Apps auf SameSite=Lax angepasst; Origin-Prüfung und lokale Verwaltungsbeschränkung bleiben erhalten.
- Zugangsparameter wird nach dem Laden aus der Browseradresszeile entfernt.
- Regressionstests prüfen die direkte Dashboard-Antwort und weiterhin abgewiesene ungültige Links.

## 0.7.1-beta

- Netzwerk-Dashboard nach ausdrücklicher Freigabe mit privater IPv4-Adresse, Zugangslink und lokal erzeugtem QR-Code.
- Freigabe jederzeit widerrufbar; Neustart deaktiviert den Netzwerkzugriff.
- Gemeinsame Dashboard-Bearbeitung auf anderen Geräten, lokale Spiel- und Programmsteuerung geschützt.
- Neue Oberfläche in Deutsch, Englisch und Französisch.
- gRPC-Abhängigkeit auf 1.14.7 aktualisiert.

## 0.7.0-beta

- Direkt startbares Windows-x64-ZIP samt Prüfsumme, Logo und Icon als Beta-Release veröffentlicht.
- Entpacktes Paket ohne separates SDK gestartet und mit gRPC-Integrationstest geprüft.

- Aktuellen eigenen Anwendungsquelltext einschließlich Weboberfläche, Dashboard, Windows-Fenstern, Sprachen und Tests veröffentlicht.
- Build-Skripte und festgelegte Abhängigkeiten für den Windows-Build ergänzt.
- Versionsangaben in Anwendung, API, Kataloggenerator und Windows-Metadaten aktualisiert.
- Cloud-Imperium-SDK, Protobuf-Schemas, Feldkataloge und erzeugte Katalogdaten vom Repository ausgeschlossen.
- SDK-Pfad wird extern über SCDDB_SDK_DIR bereitgestellt; Kataloge entstehen nur lokal.
- Bisherige generierte Katalogdokumentation aus dem aktuellen Git-Stand entfernt und durch Verweise auf die offizielle API-Dokumentation ersetzt.


## 0.6.0-alpha

- Projekt, Anwendung, Windows-Dateien und Repository in SCDDB – Star Citizen Data DashBoard umbenannt.
- Neues Logo und Windows-Icon; finale Abkürzung SC + DDB.
- Feste OBS-Quellen-IDs mit Live-Übernahme von Farben, Transparenz, Verlauf und Sprache.
- Bestehende feldbasierte Links können dem Standardprofil folgen.
- DE / EN / FR für Oberfläche, Instrumenttitel, Zustände, Zahlenformat, Tray und Windows-Dialoge.
- Dashboard im Browser oder separaten Anwendungsfenster über eine Auswahl am Dashboard-Button.
- Kacheln hinzufügen, konfigurieren, verschieben, sperren und als unabhängige OBS-Quelle verwenden.
- Responsives 4–6-Raster, Vollbild und lokale Speicherung des Layouts.
- Übernahme geschützter Passphrase und bestehender Darstellungsdaten; kein Tracking.


## 0.5.0-alpha

- Projektzeile und SC/LIVE-Beschriftung aus OBS-Overlays entfernt.
- Messwerte zentriert und Instrumenttitel vergrößert.
- Herzfrequenz mit standardmäßig aktivierter 60-Sekunden-Verlaufskurve.
- Kurven für geeignete numerische Einzelwerte per Haken zuschaltbar und pro Instrument gespeichert.
- Kurven mit begrenztem Speicher, korrekten Anzeigeeinheiten und Rücksetzen bei Datenlücken bzw. Kontextwechsel.
- OBS-Link und Vorschau vor die Overlay-Farben verschoben und Abschnitte neu nummeriert.
- Regler für Hintergrundtransparenz von 0 bis 100 %, Standard 50 %.
- Transparenz und Kurvenwahl in Vorschau und kopiertem OBS-Link berücksichtigt.
- Datenkatalog um Kurvenverfügbarkeit ergänzt. Keine Tracking-Funktion eingebaut.


## 0.4.0-alpha

- PayPal-Spendenbutton unter der Versionsnummer mit Button-ID UEJWNQLDVGCX2.
- Eigenes Windows-Fenster mit WebView2 und SC2OBS-Tray-Symbol.
- Beim Fenster-Schließen Auswahl zwischen Beenden, Weiterlaufen im Tray und Abbrechen.
- Tray-Menü Öffnen, Spenden, Schließen; Doppelklick und erneuter Programmstart öffnen das Fenster.
- Telemetrie und OBS-Quellen bleiben im Tray aktiv; Beenden räumt den lokalen Dienst auf.
- PayPal wird ausschließlich im Standardbrowser geöffnet; Buttonbild liegt lokal bei.
- WebView2- und .NET-Framework-Voraussetzungen dokumentiert.


## 0.3.0-alpha

- Projekt und Anwendung in SC2OBS umbenannt.
- Eigenes Logo: SC im oberen Bogen der 2, OBS im unteren Strich.
- Windows-Anwendungsicon und Browsericon ergänzt.
- Sichtbaren Markenhinweis in Anwendung und Dokumentation ergänzt.
- Telemetrieumfang und bestehende Einstellungen bleiben erhalten.


## 0.2.0-alpha

- Eigenständige Anwendung ohne zusätzlich gestartete oder mitgelieferte Programme.
- Vollständiger SDK-Instrumentenkatalog: 210 Instrumente in 16 Kategorien.
- Kategorienbuttons mit farbigem Aktivzustand, Suchfeld und gefiltertes Dropdown.
- Datenbeschreibung, Verfügbarkeitsanzeige, kopierbarer OBS-Link und direkte Vorschau.
- Vorschau-Beispieldaten strikt von kopierten OBS-Adressen getrennt.
- Zehn inspirierte Hersteller-/Fraktionsfarbprofile.
- Vier manuell einstellbare Farbrollen mit rechteckigen Farbfeldern, Farbrad, Helligkeit sowie RGB-/Hex-Eingabe.
- Vertragsdetails revisionsabhängig gehalten; Ereignisse kurzzeitig sichtbar; gezielte Schadensimpulse pro Instrument.
- Projektzuordnung <a href="https://www.Projekt1492.de"><img src="assets/projekt1492.jpeg" alt="Projekt1492 Logo" width="32" height="32"> www.Projekt1492.de</a> in Oberfläche, Overlays, Paket und Dokumentation.
- Quellcode weiterhin nicht im aktuellen Repository-Stand enthalten.

## 0.1.0-alpha

Erste Alpha-Version mit einzelnen Statusinstrumenten, lokaler Telemetrieverbindung, geschützter Passphrase-Speicherung und Windows-ZIP.

# Ewig Kölle – Landkarte für Sessions

Städtebau fürs Handy: das historische Köln, Ubier → CCAA → … Online bis 5 Spieler (Cloudflare Durable Object), Solo im Browser.
Sprache im Spiel, in Kommentaren, Commits und Doku: **Deutsch**, kurz. Spielerkenntnisse und Pläne: `docs/`. Langfristiges Ziel (Wahrzeichen am echten Ort): `docs/STADTBILD.md`.

## Erst lesen, was du brauchst

Nicht ganze Ordner lesen. Finde das Modul in der Tabelle, lies nur das. Dateien sind dicht geschrieben (lange Zeilen): `grep -n` vor `Read`.

### Simulation `public/sim/` (läuft auf dem Server und im Solo gleich)

| Datei | Inhalt |
|---|---|
| `data.js` | alle Daten: Waren, Rollen, Gebäude (`BUILD`), Flächen (`PAINT`), Hausstufen (`LV`), feste Bauplätze der Wahrzeichen (`SITES`, `MAUER`, siehe `docs/STADTBILD.md`), Texte (`HIST`, `KOEBES`), kleine Hilfen |
| `state.js` | der Zustand `G` eines Kölns, `use()`, `addB/delB`, `say`, `pay`, `pop`, Aufgabenzähler `qadd` |
| `map.js` | Karte 192×192 (Rhein, Insel, Furten, Bach, Wald, Lehm, Tuff). Das 96×96-Köln von Episode 1 liegt um `OFF`=48 verschoben in der Mitte; `net.js` `grow()` zieht alte Stände (v5) beim Laden um |
| `core.js` | `newGame()`, `tick()` – Reihenfolge eines Schritts |
| `path.js` | A*-Wegsuche, Träger |
| `economy.js` | Arbeit, Produktion |
| `houses.js` | Hausstufen, Zufriedenheit, Zuzug, Essen |
| `events.js` | Händler, Hochwasser, Missernte, Überfall, Meilensteine |
| `combat.js` | Regimenter, Kampf |
| `priest.js`, `koebes.js` | Priester-Figur; Schänke, Stimmung, Beliebtheit |
| `quests.js` | Aufgaben je Rolle |
| `commands.js` | Befehle der Spieler (`command`) |
| `net.js` | `snapshot`, `pack/unpack` (Speichern) |
| `welt.js` | die Welt um Köln: Städte, Weltuhr, Züge, `weltPack/weltUnpack` (siehe `docs/WELTKARTE.md`) |
| `reisen.js` | Weltkarte: Befehle `weltBefehl` (Handel, Spähen, Umkehren), Ankunft, Berichte, `weltSnap` fürs Netz |
| `lager.js` | Germanenlager: Überfälle losschicken, angreifen und plündern, Rheinland-Ziel |
| `welt-data.js` | Orte im Rheinland, Laufzeiten, Angebote, alle Balancing-Werte der Weltkarte |

`public/sim.js` sammelt nur die öffentlichen Exporte. Neue Exporte dort eintragen, wenn Client oder Server sie brauchen.
`G` ist eine Live-Bindung aus `state.js`: lesen überall, setzen nur mit `setG()`.

### Client `public/client/`

| Datei | Inhalt |
|---|---|
| `common.js` | `C` = alle veränderlichen Client-Werte (`C.S` Schnappschuss, `C.sel`, `C.mode`, `C.menu` …), Kartenfelder, Hilfen |
| `net.js` | Online (WebSocket) und Solo (`Local`, speichert in localStorage) |
| `sync.js` | Schnappschüsse übernehmen, Interpolation |
| `view.js` | Kamera, Zeichnen, Bau-Vorschau, Planung, Auflösung |
| `panel.js` | Menü unten (`ui()`), obere Leiste |
| `roles.js` | Rollen-Übersicht, Rollenleiste |
| `screens.js` | Start, Lobby, Ziele, Geschichte |
| `kampagne.js` | Seite „Ziele“: Meilensteine der laufenden Epoche, Etappen, Zuzug-Check, Rückblick |
| `theke.js` | Theke des Köbes (Stimmung, Verzällche, Lied) |
| `brauhaus.js` | Schicht im Brauhaus starten, Lobby für 1–4 Spieler (Minispiel: `public/schaenke/`, siehe `docs/SCHAENKE.md`) |
| `weltkarte.js` | Weltkarte (Knopf 🧭, Taste K): Ausschnitt, Orte antippen, Info-Blatt. Landschaft: `public/draw/rheinland.js` |
| `reise.js` | Züge auf der Weltkarte zeichnen, Handel, Spähen und Feldzug im Info-Blatt, Liste 📜 mit Berichten, Weltuhr |
| `input.js` | Antippen, Gesten, Hotkeys |
| `dnd.js` | Drag & Drop aus dem Baumenü |
| `fly.js` | Vogelflug (dazu `public/bird.js`, `public/gyro.js`) |
| `explain.js` | Rollen-Tipps (`suggest`), Erklärungen beim Gedrückthalten |
| `gfxpanel.js` | ⚙️ Einstellungen, Menüsteuerung (`C.steuer`: ☰, Karte oder beides) |
| `szene.js` | `?szene=<name>`: Solo aus festem Spielstand, springt zum Feature (Szenen in `public/szenen/`) |
| `main.js` | Hauptschleife und Start (läuft als Letztes) |

Grafik: `public/gl/ground.js` (Boden in WebGL2: ganze Karte als ein Viereck, Feld-Daten als Textur, Muster-Atlas; `?gl=0` = alter Boden),
`public/render.js` (Gebäude, Bäume, Figuren auf Canvas 2D darüber; Bäume und ferne Gebäude als vorgezeichnete Bildchen). Baustil je Epoche: `public/draw/themen.js` (Epoche 2: `draw/ccaa.js`), Grundzeichnung (Ubier) in `render.js` und `draw/`. Weitere: `sfx.js`, `music.js`, `gfx.js`. Server: `src/room.js` (Durable Object), `src/worker.js`.

Regeln: Eine Datei bleibt unter ~400 Zeilen, sonst teilen. Veränderliche Client-Werte gehören in `C`, nicht in `let` auf Modulebene
(ES-Module können fremde `let` nicht setzen). Kein Code mit Nebenwirkung auf Modulebene, der Werte aus einem Modul im Kreis braucht – im Zweifel in `main.js`.

## Prüfen

| Befehl | Was |
|---|---|
| `npm test` | Simulation mit festem Zufall: neues Köln + Spielstand `saves/CCAA-2026-12-16.json` mit Befehlen, Fingerabdruck in `tests/golden.json`. Dazu der echte Online-Raum mit mehreren Spielern (`tests/raum.test.mjs`) |
| `UPDATE=1 npm test` | Fingerabdruck neu schreiben – **nur** wenn sich der Spielablauf absichtlich ändert (Balance, Regeln). Im Commit sagen, warum |
| `npm run test:browser` | Rauchtest in Chromium: Solo mit CCAA-Stand, Menüs, Theke, Vogelflug, keine Konsolenfehler. `SHOT=bild.png` speichert ein Bild. Schneller in Teilen gleichzeitig: `SZENE=rundgang`, `SZENE=online` (zwei Handys), `SZENE=theke,schicht,…` |
| `npm run test:episode1` | Episode 1 bleibt spielbar: alter Code (Commit `c5d9543`) lädt den Endstand `saves/episode-1-ende.json` und startet neu. Spielen: `npm run episode1`, siehe `docs/EPISODE-1.md` |
| `node tools/testspieler.mjs 12` | Balance der Schicht: Testspieler (Anfänger bis geübt) spielen alle Brauhäuser zu 1–4 |
| `npm run serve` | lokal spielen (Solo) auf http://localhost:8787, Szenen mit `/?szene=<name>` |

Reine Umbauten (Aufteilen, Aufräumen) dürfen den Fingerabdruck **nicht** ändern.
Deploy: Workers Builds baut `main` mit `npm run build` – rote Tests = kein Deploy.

## Ablauf einer Session

1. Eigener Branch, ein Feature. Nur die Module anfassen, die das Feature braucht (parallele Sessions arbeiten an verschiedenen Modulen).
2. Szene anlegen: `public/szenen/<feature>.js` springt direkt zum Feature (Vorlage: `public/szenen/_vorlage.md`).
3. `npm test` und `npm run test:browser` vor jedem Push (startet auch jede Szene).
4. Push. Workers Builds baut automatisch die Vorschau `ewig-koelle-<branch>` (eigene Welt, echtes Köln unberührt, ca. 1–2 Min.).
5. `npm run link -- <szene>` wartet, bis genau dieser Stand online ist, und gibt den Link aus.
   Bild: `SZENE=<szene> BILDER=<scratchpad> npm run test:browser`, dann `<scratchpad>/<szene>.png` an den Nutzer schicken.
6. Am Ende diese Antwort – **nicht** in einen Codeblock, der Link muss anklickbar sein (Markdown-Link mit voller URL):

🔗 **Testen:** [<URL aus npm run link>](<URL aus npm run link>)
✨ **Neu:** <ein Satz>
🧪 **Bitte prüfen:** 1. … 2. …
⚠️ **Bekannt:** <Lücken>

Baut Cloudflare nicht (Fehler in Workers Builds): `CLOUDFLARE_API_TOKEN=dummy npm run preview` deployt die Vorschau direkt aus der Session.
Die Sandbox darf `*.workers.dev`-Vorschauen nicht selbst öffnen; `npm run link` prüft über die Cloudflare-API. Nach dem Merge
räumt `npm run prune` Vorschau-Worker ohne Branch weg (löscht Worker, vorher fragen).

## Sparsam

- Diese Landkarte statt Suchen quer durchs Repo. Große Dateien nur stückweise lesen.
- Kleine Aufgaben (Texte, Farben, Zahlen) brauchen keinen Plan und keinen Agenten.
- Cloudflare-Gratisplan: keine zusätzlichen Nachrichten pro Sekunde ohne Grund, `node tools/limits.mjs [Datum]` zeigt den Verbrauch.
  Engpass ist die Wachzeit des Durable Objects (nicht die Ticks): der Raum schläft nach 10 Min. ohne Eingabe (`src/room.js`, Hibernation).

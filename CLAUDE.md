# Ewig Kölle – Landkarte für Sessions

Städtebau fürs Handy: das historische Köln, Ubier → CCAA → … Online bis 5 Spieler (Cloudflare Durable Object), Solo im Browser.
Sprache im Spiel, in Kommentaren, Commits und Doku: **Deutsch**, kurz. Spielerkenntnisse und Pläne: `docs/`.

## Erst lesen, was du brauchst

Nicht ganze Ordner lesen. Finde das Modul in der Tabelle, lies nur das. Dateien sind dicht geschrieben (lange Zeilen): `grep -n` vor `Read`.

### Simulation `public/sim/` (läuft auf dem Server und im Solo gleich)

| Datei | Inhalt |
|---|---|
| `data.js` | alle Daten: Waren, Rollen, Gebäude (`BUILD`), Flächen (`PAINT`), Hausstufen (`LV`), Texte (`HIST`, `KOEBES`), kleine Hilfen |
| `state.js` | der Zustand `G` eines Kölns, `use()`, `addB/delB`, `say`, `pay`, `pop`, Aufgabenzähler `qadd` |
| `map.js` | Karte (Rhein, Insel, Furten, Bach, Wald, Lehm, Tuff) |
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
| `theke.js` | Theke des Köbes (dazu `public/zapf.js`) |
| `input.js` | Antippen, Gesten, Hotkeys |
| `dnd.js` | Drag & Drop aus dem Baumenü |
| `fly.js` | Vogelflug (dazu `public/bird.js`, `public/gyro.js`) |
| `explain.js` | Rollen-Tipps (`suggest`), Erklärungen beim Gedrückthalten |
| `gfxpanel.js` | ⚙️ Einstellungen |
| `main.js` | Hauptschleife und Start (läuft als Letztes) |

Weitere: `public/render.js` (Iso-Grafik, Canvas 2D; wird zu WebGL), `sfx.js`, `music.js`, `gfx.js`. Server: `src/room.js` (Durable Object), `src/worker.js`.

Regeln: Eine Datei bleibt unter ~400 Zeilen, sonst teilen. Veränderliche Client-Werte gehören in `C`, nicht in `let` auf Modulebene
(ES-Module können fremde `let` nicht setzen). Kein Code mit Nebenwirkung auf Modulebene, der Werte aus einem Modul im Kreis braucht – im Zweifel in `main.js`.

## Prüfen

| Befehl | Was |
|---|---|
| `npm test` | Simulation mit festem Zufall: neues Köln + Spielstand `saves/CCAA-2026-12-16.json` mit Befehlen, Fingerabdruck in `tests/golden.json` |
| `UPDATE=1 npm test` | Fingerabdruck neu schreiben – **nur** wenn sich der Spielablauf absichtlich ändert (Balance, Regeln). Im Commit sagen, warum |
| `npm run test:browser` | Rauchtest in Chromium: Solo mit CCAA-Stand, Menüs, Theke, Vogelflug, keine Konsolenfehler. `SHOT=bild.png` speichert ein Bild |
| `npm run serve` | lokal spielen (Solo) auf http://localhost:8787 |

Reine Umbauten (Aufteilen, Aufräumen) dürfen den Fingerabdruck **nicht** ändern.
Deploy: Workers Builds baut `main` mit `npm run build` – rote Tests = kein Deploy.

## Ablauf einer Session

1. Eigener Branch, ein Feature. Nur die Module anfassen, die das Feature braucht (parallele Sessions arbeiten an verschiedenen Modulen).
2. `npm test` und `npm run test:browser` vor jedem Push.
3. Am Ende diese Antwort (Format aus `docs/ARCHITEKTUR-2.md`):

```
🔗 Testen: <Vorschau-Link des Branches>?szene=<name>
✨ Neu: <ein Satz>
🧪 Bitte prüfen: 1. … 2. …
⚠️ Bekannt: <Lücken>
```

Vorschau-Worker je Branch und `?szene=` kommen in Schritt 2 (`docs/ARCHITEKTUR-2.md`); bis dahin den Screenshot aus `npm run test:browser` schicken.

## Sparsam

- Diese Landkarte statt Suchen quer durchs Repo. Große Dateien nur stückweise lesen.
- Kleine Aufgaben (Texte, Farben, Zahlen) brauchen keinen Plan und keinen Agenten.
- Cloudflare-Gratisplan: keine zusätzlichen Nachrichten pro Sekunde ohne Grund, `tools/limits.mjs` zeigt den Verbrauch.

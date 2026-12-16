# Ewig Kölle

Städtebau fürs Handy: Ihr baut das historische Köln, von der Ubier-Siedlung (38 v. Chr.) bis heute und darüber hinaus.
Allein oder mit bis zu 5 Spielern online. Das Spiel endet nie. Kühe gibt es trotzdem.

**Spielen:** https://ewig-koelle.gta-7.workers.dev (eigener Worker, `npx wrangler deploy -c wrangler.ewig.toml`; unter kuhdaemmerung.* läuft weiter Kuhdämmerung)
→ „Neues Köln online gründen“ → Code oder Link verschicken → jeder kann jederzeit dazukommen.

Spielregeln und Hintergründe: [`docs/DESIGN-EWIG-KOELLE.md`](docs/DESIGN-EWIG-KOELLE.md).

## Bauen

Wege, Wohnzonen, Wälle, Dämme und Abriss werden **erst geplant** (orange): mehrere Züge ziehen, dann ✓ Bauen,
↶ Rückgängig (letzter Zug) oder ✕ Verwerfen.

Gebäude im Menü 🏗️ Bauen **auf die Karte ziehen** (Drag & Drop) oder antippen und dann auf der Karte tippen bzw. schieben.
Die Vorschau zeigt Platz und Versorgungskreis: grün = geht, rot = geht nicht (Grund steht unten). Mit dem Finger schwebt sie
über dem Finger, eine Linie zeigt die Verbindung. Am Kartenrand kurz verweilen schiebt die Ansicht mit. Über dem Menü loslassen bricht ab.

## Menü & Ton

Hauptmenü in Gruppen: 🏗️ Bauen · 🎭 Aktionen · 🏛️ Stadt. Das Baumenü ist nach Essen, Rohstoffen, Versorgung und Schutz sortiert.
Soundeffekte (live synthetisiert, ohne Dateien): Boing beim Bauen, Kuh-Muhen, Ka-Ching beim Händler, Schunkel-Walzer beim Fest, Kazoo-Alarm bei Überfällen, Posaune bei Fehlern. Hotkeys (Tastenname steht auf dem Knopf): 1–9, 0, X, C, V, B, N der Reihe nach, Esc = Zurück, ↵ = Bauen/Fertig, Z = Rückgängig, P = Pause, T = Ton, U = Musik, M = Karte/Vogel. Ton an/aus im Stadt-Menü, Lautstärke unter ⚙️.

**Soundtrack** (`public/music.js`, generativ und live synthetisiert, ohne Dateien): Jede Stimmung hat ein festes Leitmotiv, das bei jedem Durchlauf leicht variiert.

| Stimmung | Wann | Klang |
|---|---|---|
| Ubier | Epoche 1 | Hirtenflöte über Dudelsack-Bordun, Rahmentrommel, D-dorisch |
| Colonia | nach den Meilensteinen | Leier-Arpeggien, Tuba, Buccina-Horn, Marschtrommel, C-Dur |
| Fest | 🍺 Runde läuft | Schunkel-Walzer (3/4) mit Akkordeon und Umpa-pa, Gläserklirren |
| Überfall | ⚔️ | Kriegstrommeln, Hörner, harmonisch Moll, schnell |
| Hochwasser | 🌊 | Wassertropfen-Arpeggien über tiefem Brummen |
| Winter | ❄️ | langsamer, Glocken statt Flöte, keine Trommeln |

Gewechselt wird am nächsten Taktanfang. Pause = leise. 🎵 Musik an/aus im Stadt-Menü (Taste U), eigener Regler unter ⚙️.

## Rollen

📐 Baumeister · ⚖️ Händler · ⚔️ Feldherr · 🔥 Priester · 🍺 Köbes. Wechsel jederzeit in der Rollenleiste. Nur die aktuelle Rolle darf ihre Arbeit tun,
jede Rolle hat zwei Aufgaben mit Belohnung. Der Priester läuft als Figur durch die Stadt und in die Häuser, segnet und heilt.
Der Köbes bedient in der Schänke die Gäste (Minispiel) und schmeißt Runden, mit Sprüchen auf Kölsch. Details: [`docs/rollen.md`](docs/rollen.md).

## Steuerung: Vogelflug 🐦

Ihr fliegt als Vogel über Köln und führt von oben Regie. Die Karte dreht sich beim Fliegen nie. Drei Steuerarten (🕊️ oben links):

| Steuerart | Richtung | Rechter Schieber | Höhe |
|---|---|---|---|
| 👍 Daumen (Standard) | linker Daumen zeigt die Richtung auf dem Bildschirm, weit raus = schnell | Flughöhe | Schieber |
| 📱 Neigen | Handy kippen wie eine Murmel (Daumen geht auch) | Flughöhe | Schieber |
| 🚗 Lenkrad | wie im Köln-Heli: Handy drehen = Kurve | Tempo | linker Daumen hoch/runter, Handy kippen |

**Flughöhe bis 800 m:** Der Schieber arbeitet logarithmisch (unten fein, oben schnell). Ganz oben sieht man die ganze Karte samt Umgebung.

Ohne Wendekreis (Standard) dreht der Vogel sofort in Daumenrichtung; 🔄 im Vogel-Menü schaltet Kurven mit Schwung ein. Kurz tippen wählt Gebäude oder Regimenter aus. Lässt man los, macht der Vogel sein Ding. Sturzflug macht schnell, Steigen kostet Tempo.
Tastatur: Pfeile/WASD = Richtung, R/F = Höhe, Leertaste = bremsen (Lenkrad: A/D Kurve, W/S Höhe, ↑/↓ Tempo). 🗺️ schaltet zurück zur Karte.

| Vogel | Flugverhalten |
|---|---|
| 🦅 Adler | hoch und ruhig, weite Kurven; losgelassen kreist er in der Thermik und steigt |
| 🦉 Eule | ein paar Flügelschläge, dann langes Gleiten; bremst blitzschnell |
| 🤍 Schleiereule | tief und langsam; losgelassen rüttelt sie auf der Stelle |
| 🐦 Schwalbe | pfeilschnell und wendig, steht nie still, zieht Haken |
| 🕊️ Taubos | Kölns Stadttaube: flattert eifrig und nickt; losgelassen setzt sie sich hin |

## Architektur

```
Handy 1–5 ──WebSocket──► Worker (/ws/CODE) ──► Durable Object „Room“ (ein Objekt pro Köln)
                                               • autoritative Simulation, 20 Ticks/s
                                               • Schnappschuss 10 Hz, Gebäude nur als Änderung
                                               • läuft, solange einer online ist, sonst Pause
                                               • speichert dauerhaft (SQLite-Storage)
                                               • reicht Vogelpositionen nur weiter (nicht gespeichert)
```

| Teil | Datei | Aufgabe |
|---|---|---|
| Simulation | `public/sim/*.js` (gesammelt in `public/sim.js`) | Karte, Wirtschaft, Bewohner, Ereignisse, Kampf; läuft im Server und im Solo-Modus im Browser |
| Server | `src/room.js` | Durable Object: Plätze (max. 5), Tick-Schleife, Befehle prüfen, Speichern |
| Einstieg | `src/worker.js` | liefert Dateien aus, vergibt Codes, leitet WebSockets weiter |
| Client | `public/client/*.js` (Einstieg `public/client.js`) | Menüs, Rollen-Vorschläge, Malen von Wegen/Zonen, Regimenter, Interpolation |
| Grafik | `public/render.js` | Iso-Grafik, drehbar und neigbar, Kartenansichten |
| Vogelflug | `public/bird.js`, `public/gyro.js` | Flugprofile und Lenkrad-Steuerung; `gyro.js` ist aus dem Köln-Heli übernommen |
| Grafik-Menü | `public/gfx.js` | ⚙️ im Spiel: Kamera-Neigung, Zoom, Schatten, Detail |

Welche Datei was macht, steht in [`CLAUDE.md`](CLAUDE.md). Tests: `npm test` (Simulation) und `npm run test:browser` (Rauchtest); `npm run build` prüft vor jedem Deploy.

## Cloudflare-Grenzen im Blick

Läuft im kostenlosen Workers-Plan. `node tools/limits.mjs` zeigt den Verbrauch von heute (UTC) gegen die Tagesgrenzen
(braucht `CLOUDFLARE_API_TOKEN` mit „Account Analytics: Read“). Eine tägliche Prüfung meldet sich, sobald ein Wert über 50 % liegt.

| Grenze pro Tag (gratis) | Wofür bei uns | Grob verbraucht |
|---|---|---|
| 100.000 Worker-Anfragen | Seite laden, WebSocket öffnen | ~15 pro Besuch |
| 100.000 Durable-Object-Anfragen | eingehende Nachrichten (20 = 1 Anfrage): Vogel 4/s, Ping, Befehle | ~750 pro Spieler und Stunde |
| 13.000 GB-s Durable-Object-Dauer | Köln läuft, solange einer online ist | ~460 pro Spielstunde → ~28 Spielstunden pro Tag |
| 100.000 geschriebene Zeilen | Speichern alle 15 s | ~480 pro Spielstunde |

## Entwicklung

```
npm install
npm run dev      # lokal auf http://localhost:8787 (baut src/static.js selbst)
npm run deploy   # zu Cloudflare
```

Solo läuft auch ohne Server: `public/` mit einem beliebigen Webserver ausliefern.

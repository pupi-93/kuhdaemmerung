# Ewig Kölle

Städtebau fürs Handy: Ihr baut das historische Köln, von der Ubier-Siedlung (38 v. Chr.) bis heute und darüber hinaus.
Allein oder mit bis zu 5 Spielern online. Das Spiel endet nie. Kühe gibt es trotzdem.

**Spielen:** https://kuhdaemmerung.gta-7.workers.dev
→ „Neues Köln online gründen“ → Code oder Link verschicken → jeder kann jederzeit dazukommen.

Spielregeln und Hintergründe: [`docs/DESIGN-EWIG-KOELLE.md`](docs/DESIGN-EWIG-KOELLE.md).

## Steuerung: Vogelflug 🐦

Ihr fliegt als Vogel über Köln und führt von oben Regie. Die Steuerung stammt aus dem Köln-Heli (Modus 📱 LENKRAD).

| Eingabe | Wirkung |
|---|---|
| 📱 Handy wie ein Lenkrad drehen | Kurve |
| 📱 Oberkante zu sich / weg kippen | steigen / sinken |
| 👉 rechte Bildschirmhälfte | Tempo-Schieber, bleibt stehen, wo man ihn lässt |
| 👈 linker Daumen (Stick erscheint, wo er aufsetzt) | hoch/runter = Höhe, seitlich = seitwärts (ohne Lagesensor: lenken) |
| 👆 kurz tippen | Gebäude oder Regiment auswählen |
| ⌨️ ←/→ bzw. A/D, W/S, ↑/↓, Leertaste | Kurve, Höhe, Tempo, bremsen |
| 🗺️ (oben links) | Vogelflug aus: klassische Karte zum Wischen und Zoomen |

Die Flughöhe bestimmt den Zoom: tief = nah dran, hoch = Überblick. Wer gerade baut, hält den Vogel an. Mitspieler sieht man als Vogel mit farbigem Ring.

| Vogel | Flugverhalten |
|---|---|
| 🦅 Adler | hoch und ruhig, weite Kurven, die Thermik trägt ihn in der Kurve nach oben |
| 🦉 Eule | lautlos und weich, gleitet lange, bremst blitzschnell |
| 🤍 Schleiereule | tief und langsam, rüttelt bei Tempo 0 auf der Stelle |
| 🐦 Schwalbe | pfeilschnell und wendig, steht nie still, im Sturzflug noch schneller |
| 🕊️ Taubos | Kölns Stadttaube: flattert ruckartig, setzt sich bei Tempo 0 hin |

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
| Simulation | `public/sim.js` | Karte, Wirtschaft, Bewohner, Ereignisse, Kampf; läuft im Server und im Solo-Modus im Browser |
| Server | `src/room.js` | Durable Object: Plätze (max. 5), Tick-Schleife, Befehle prüfen, Speichern |
| Einstieg | `src/worker.js` | liefert Dateien aus, vergibt Codes, leitet WebSockets weiter |
| Client | `public/client.js` | Menüs, Rollen-Vorschläge, Malen von Wegen/Zonen, Regimenter, Interpolation |
| Grafik | `public/render.js` | Iso-Grafik, drehbar und neigbar, Kartenansichten |
| Vogelflug | `public/bird.js`, `public/gyro.js` | Flugprofile und Lenkrad-Steuerung; `gyro.js` ist aus dem Köln-Heli übernommen |
| Grafik-Menü | `public/gfx.js` | ⚙️ im Spiel: Kamera-Neigung, Zoom, Schatten, Detail |

`public/render_pixel.js`, `pix.js`, `terrain.js`, `bld.js`, `units.js` gehören zum alten Kuhdämmerung-Spiel und werden nicht mehr geladen.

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

# Kuhdämmerung

Echtzeit-Strategiespiel fürs Handy – allein oder zu zweit online (Koop gegen das Frostnest).

**Spielen:** https://kuhdaemmerung.gta-7.workers.dev
→ „Online-Spiel erstellen“ → Code/Link an den Kumpel → beide drin → Starten.

## Architektur

```
Handy A ──WebSocket──┐                         ┌─ Durable Object „Room“ (ein Objekt pro Raumcode)
                      ├─► Worker (/ws/CODE) ──►│  • autoritative Simulation, 20 Ticks/s
Handy B ──WebSocket──┘                         │  • Schnappschuss 10 Hz (~1 KB) an beide
                                               │  • Speicherung alle 15 s (SQLite-Storage)
                                               └─ fehlt ein Spieler → Spiel hält an
```

| Teil | Datei | Aufgabe |
|---|---|---|
| Simulation | `public/sim.js` | Spiellogik, reines JSON, läuft im Server **und** im Solo-Modus im Browser |
| Server | `src/room.js` | Durable Object: Lobby, Sitzplätze, Tick-Schleife, Befehle prüfen |
| Einstieg | `src/worker.js` | liefert Dateien aus, vergibt Codes, leitet WebSockets weiter |
| Client | `public/client.js` | Eingabe, Menüs, Bau-/Technologiebaum, 200 ms Interpolationspuffer gegen Ruckeln |
| Grafik | `public/render.js` | Pixel-Art-Iso-Ansicht (feste Kamera): vorgerenderter Boden, Objekte nach Tiefe sortiert, Pixelgitter-Zoom |
| Pixel-Werkzeug | `public/pix.js` | Pixelgenaues Malen ohne Kantenglättung, Hue-Shift-Farbrampen, Dithering, farbige Konturen |
| Kunst | `public/terrain.js`, `bld.js`, `units.js` | Boden/Natur, Gebäude, Chibi-Einheiten – alles prozedural gemalt und zwischengespeichert |

- **Ruckelfrei:** Server rechnet, Handys interpolieren zwischen Schnappschüssen; Netz-Jitter bis ~200 ms bleibt unsichtbar.
- **Wiederverbinden:** Sitzplatz hängt an einem Token im Browser; Reload/Funkloch → automatisch zurück ins Spiel.
- **Raum:** wird nahe beim ersten Spieler angelegt; verwaiste Räume löschen sich nach 3 Tagen.

## Entwicklung

```
npm install
npm run dev      # lokal auf http://localhost:8787
npm run deploy   # zu Cloudflare
```

## Bau- & Technologiebaum

Im Spiel unter **🌳 Baum**. Gebäude brauchen ein Zeitalter und oft ein Vorgängergebäude
(z. B. Schmiede → Turm/Universität → Werkstatt). 20 Technologien werden in den Gebäuden erforscht
(Doppelaxt, Spitzhacke, Schwerer Pflug, Kettenhemd, Ballistik …).

## Karte & Nebel

- Karte 80×120 Felder, Fluss in der Mitte mit Furten. Dörfer unten links und rechts, Frostnest oben.
- Kriegsnebel: unerkundet = schwarz, erkundet ohne Sicht = abgedunkelt. Sicht kommt von Einheiten und Gebäuden beider Spieler (Team-Sicht). Erkundet wird im Server gespeichert.
- Hütehund 🐕 (Dorfzentrum) ist ein schneller Späher mit großer Sicht.
- Vorratskisten 🎁 liegen verstreut; wer drübergeht, sammelt die Vorräte.

## Animationen

Jede Einheit hat 4-Bild-Folgen für Laufen, Stehen (mit Blinzeln) und jede Tätigkeit (Holz, Stein, Graben, Ernten, Nahkampf, Schießen, Beißen) in `public/units.js`. Treffer-Partikel entstehen im Takt der Bilder (`render.js`, `WORKFX`). Gebäude haben bewegte Teile (Fahnen, Mühlenflügel, Schmiedefeuer, Tempel-Leuchten, Frostnest) in `bld.js` (`liveParts`). Jahreszeiten färben Boden und Bäume um und lassen Blütenblätter, Glühwürmchen, Blätter oder Schnee fallen.

Zoom rastet auf ganze Geräte-Pixel pro Kunst-Pixel ein (`snapZoom`), daher bleibt die Pixelgrafik scharf. Drehen/Neigen der Karte gibt es nicht mehr; der 🏠-Knopf springt zum Dorfzentrum.

## Regeln

- Ziel: bis in die Pulverzeit kommen und gemeinsam das Frostnest und die zwei Frosthöhlen zerstören. Solange das Nest steht, kommen Wellen. Verloren, wenn alle Dorfzentren fallen.
- Schaufel: neben Wasser entsteht ein Bewässerungsgraben, auf Glitzern ein Relikt, sonst eine Fallgrube.

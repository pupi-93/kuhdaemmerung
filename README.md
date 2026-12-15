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
| Grafik (Iso) | `public/render.js` | Standard: flaches Gelände im Age-of-Empires-Stil, Drehung in 45°-Schritten (Knopf oder Zwei-Finger-Drehen), Bau-Vorschau |
| Grafik (Pixel) | `public/render_pixel.js` + `pix.js`, `terrain.js`, `bld.js`, `units.js` | Pixel-Art mit fester Kamera, Zoom rastet auf ganze Pixel ein |
| Grafik-Menü | `public/gfx.js` | ⚙️ im Spiel: Stil, Kamera-Neigung, Zoom, Wisch-Tempo, Drehen, Feldgitter, Schatten, Detail – gespeichert im Browser |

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

Laufen, Hacken, Graben, Schießen und Schlagen sind in `public/render.js` (`drawUnit`, `humanA`). Partikel und Schadenszahlen (`fxAt`, `fxText`) entstehen im Client aus den Veränderungen zwischen zwei Schnappschüssen, nicht im Server.

## Regeln

- Ziel: bis in die Pulverzeit kommen und gemeinsam das Frostnest und die zwei Frosthöhlen zerstören. Solange das Nest steht, kommen Wellen. Verloren, wenn alle Dorfzentren fallen.
- Schaufel: neben Wasser entsteht ein Bewässerungsgraben, auf Glitzern ein Relikt, sonst eine Fallgrube.

## Steuerung (AoE-Stil)

| Aktion | Wirkung |
|---|---|
| Einheit antippen | wählen (bei Mehrfachauswahl: Ziel) |
| Einheit doppeltippen | alle sichtbaren Einheiten gleicher Art wählen |
| 😴 Alle Freien / 👷 Im Blick | alle freien bzw. sichtbaren Dorfbewohner wählen |
| ⚔️ Armee | alle Kämpfer wählen |
| Ziel antippen (Boden) | Gruppe läuft; Armee bildet einen Block mit Front zum Ziel |
| Ziel antippen (Ressource / Acker) | Dorfbewohner arbeiten dort |
| Ziehen / Zwei Finger | verschieben / zoomen |

## Bauen

Gebäude im Menü wählen, dann auf die Karte tippen – oder **gedrückt halten**: Die Vorschau zeigt Fläche (grün = frei, rot = belegt) und Gebäude. Ziehen verschiebt sie, Loslassen baut.

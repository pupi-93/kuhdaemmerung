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
| Client | `public/client.js` | Zeichnen, Eingabe, 200 ms Interpolationspuffer gegen Ruckeln |

- **Ruckelfrei:** Server rechnet, Handys interpolieren zwischen Schnappschüssen; Netz-Jitter bis ~200 ms bleibt unsichtbar.
- **Wiederverbinden:** Sitzplatz hängt an einem Token im Browser; Reload/Funkloch → automatisch zurück ins Spiel.
- **Raum:** wird nahe beim ersten Spieler angelegt; verwaiste Räume löschen sich nach 3 Tagen.

## Entwicklung

```
npm install
npm run dev      # lokal auf http://localhost:8787
npm run deploy   # zu Cloudflare
```

## Regeln

- Ziel: bis in die Pulverzeit kommen und das Frostnest zerstören. Verloren, wenn alle Dorfzentren fallen.
- Schaufel: neben Wasser entsteht ein Bewässerungsgraben, auf Glitzern ein Relikt, sonst eine Fallgrube.

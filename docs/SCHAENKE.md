# Schänke – Kneipen-Minispiel (Plan)

Overcooked-artig, stressig, Pixelart. Gut gespielte Schicht → Stimmung → Beliebtheit → Zuzug.

| Thema | Entscheidung |
|---|---|
| Spieler | 1–2 online, je Handy: Köbes + 1 Zapfjung (beliebige Rolle) |
| Netz | Gastgeber-Handy rechnet die Schicht, DO leitet weiter, Ergebnis an die Stadt |
| Runde | Schicht 3 Min., danach 1–3 ⭐, neue Schicht frühestens nach 5 Min. |
| Wirkung | 3 ⭐: Schänken-Stimmung ~90 %, +5 Beliebtheit, klingt in ~10 Min. ab |
| Nachschub | 1 Fass = 1 Bier aus `G.st.beer`, Essen aus Brot (Halve Hahn) und Fisch (Bratfisch) |
| Steuerung | Joystick links, rechts „Nehmen/Ablegen“ + „Benutzen“; PC: WASD/Pfeile, E, Leertaste (Hinweise am Computer: `tasten.js`) |
| Stationen | Fass anstechen/wechseln, Spülbecken, Kranz & Tische, Küche (Halve Hahn, Bratfisch) |
| Zapfen | Nahansicht am Hahn: halten = Hahn auf, Daumen seitlich = Glas kippen, aufrichten = Krönchen. 2 Hähne |
| Tempo | Stange ~1,2 s, Kranz (11) Profi ~15 s, mit Doppelhahn ~8 s (echt: 40–60 s) |
| Pixel | Kneipe 320×240, Zapf-Nahansicht 192×144 |
| Alt | `public/zapf.js` + alte Theke fallen weg; ohne Spieler zapft Personal langsam (`sim/koebes.js`) |

## Schritte

1. ✅ Zapf-Nahansicht `public/schaenke/zapfen.js`, Kranz-Probe `public/schaenke/probe.js`, Szene `?szene=zapfen`
2. ✅ Kneipe top-down Solo: `kneipe.js` (Logik ohne DOM), `kmalen.js`, `schicht.js`, Befehl `schicht`, Szene `?szene=schicht`
3. Online zu zweit

Einführung beim ersten Start: `einfuehrung.js` (Uhr steht, ein Gast, Pfeil; `localStorage.ek_schicht_tut`).

## Zapfen (Physik, vereinfacht)

- Glas als Pixelmaske, gedreht um einen Punkt nahe der Öffnung. Füllung = die untersten Innenpixel nach Welt-y sortiert → Oberfläche bleibt waagrecht.
- Schaumanteil des Strahls: aufrecht ~55 %, schräg 40° ~8 %, plus Fallhöhe. Schaum fällt langsam zu Bier zusammen.
- Gut: Bier am Eichstrich (80 %), Krone 10–20 %, nichts übergelaufen. Kippen beim Absetzen kann überlaufen lassen.

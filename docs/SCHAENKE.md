# Brauhaus – Kneipen-Minispiel (Schicht)

Overcooked-artig, stressig, Pixelart. Gut gespielte Schicht → Stimmung → Beliebtheit → Zuzug.

| Thema | Entscheidung |
|---|---|
| Ort | nur im 🍻 Brauhaus (2×2, 4 🌾 → 10 🍺, größte Kneipe, Geselligkeit Radius 12). Die Schänke behält Stimmung, Verzällche, Lied |
| Spieler | 1–4 online, je eigenes Handy: der Köbes startet, bis zu 3 andere machen mit (beliebige Rolle) |
| Netz | Gastgeber-Handy rechnet die Schicht, DO leitet weiter, Ergebnis an die Stadt |
| Runde | Schicht 3 Min., danach 1–3 ⭐, neue Schicht frühestens nach 5 Min. |
| Wirkung | 3 ⭐: Schänken-Stimmung ~90 %, +5 Beliebtheit, klingt in ~10 Min. ab |
| Nachschub | 1 Fass = 1 Bier aus `G.st.beer`, Essen aus Brot (Halve Hahn) und Fisch (Bratfisch) |
| Steuerung | Joystick links, rechts „Nehmen/Ablegen“ + „Benutzen“; PC: WASD/Pfeile |
| Stationen | Fass anstechen/wechseln, Spülbecken, Kranz & Tische, Küche (Halve Hahn, Bratfisch) |
| Zapfen | Nahansicht am Hahn: halten = Hahn auf, Daumen seitlich = Glas kippen, aufrichten = Krönchen. 2 Hähne |
| Tempo | Stange ~1,2 s, Kranz (11) Profi ~15 s, mit Doppelhahn ~8 s (echt: 40–60 s) |
| Pixel | Kneipe 320×240, Zapf-Nahansicht 192×144 |
| Alt | `public/zapf.js` + alte Theke fallen weg; ohne Spieler zapft Personal langsam (`sim/koebes.js`) |

## Schritte

1. ✅ Zapf-Nahansicht `public/schaenke/zapfen.js`, Kranz-Probe `public/schaenke/probe.js`, Szene `?szene=zapfen`
2. ✅ Kneipe top-down Solo: `kneipe.js` (Logik ohne DOM), `kmalen.js`, `schicht.js`, Befehl `schicht`, Szene `?szene=schicht`
3. ✅ Brauhaus + online zu 1–4: Lobby `public/client/brauhaus.js`, Protokoll `public/schaenke/netz.js`, Raum reicht `{t:'kn'}` weiter, Szene `?szene=brauhaus`, Tests `tests/schicht.test.mjs`

## Schwierigkeit nach Spielerzahl (`STUFE` in `kneipe.js`)

| Spieler | Andrang | Gäste zugleich (max.) | Geduld | Sterne ab | Zapfstellen |
|---|---|---|---|---|---|
| 1 | ×1 | 13 | 100 % | 90 / 200 / 330 | 1 |
| 2 | ×1,6 | 17 | 95 % | 140 / 320 / 530 | 1 |
| 3 | ×2,2 | 20 | 90 % | 200 / 440 / 730 | 2 |
| 4 | ×2,8 | 20 | 85 % | 250 / 560 / 920 | 2 |

## Brauhäuser: Name und Stufe (`BRAUHAUS` in `sim/data.js`, `stufe()` in `kneipe.js`)

Jedes neue Brauhaus bekommt die kleinste freie Nummer `b.nr`. Je Nummer: Andrang +25 %, Gäste zugleich +12 %, Geduld −8 %, mehr Essen, Sterne-Grenzen +20 %, Beliebtheit +25 %. Ab Nr. 6 gleich schwer.

## Sprüche

`public/schaenke/sprueche.js`, nach Anlass. Höchstens einer alle 2,5 s (eilige nach 1 s).

## Netz

- Das Handy des Köbes rechnet und schickt 10×/s ein Bild (≤ ~4 kB) an die Mitspieler. Mitspieler schicken ihren Platz (laufen ohne Verzögerung) und nummerierte Handlungen, bis sie bestätigt sind.
- Mitspieler weg: nach 8 s ohne Nachricht frei gegeben (Zapfstelle, Gläser, Kranz), kommt er wieder, spielt er weiter. Köbes weg: nach 15 s Ende, die Schicht zählt nicht.

Einführung beim ersten Start: `einfuehrung.js` (Uhr steht, ein Gast, Pfeil; `localStorage.ek_schicht_tut`).

## Zapfen (Physik, vereinfacht)

- Glas als Pixelmaske, gedreht um einen Punkt nahe der Öffnung. Füllung = die untersten Innenpixel nach Welt-y sortiert → Oberfläche bleibt waagrecht.
- Schaumanteil des Strahls: aufrecht ~55 %, schräg 40° ~8 %, plus Fallhöhe. Schaum fällt langsam zu Bier zusammen.
- Gut: Bier am Eichstrich (80 %), Krone 10–20 %, nichts übergelaufen. Kippen beim Absetzen kann überlaufen lassen.

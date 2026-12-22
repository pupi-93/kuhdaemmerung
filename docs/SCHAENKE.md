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
| Steuerung | Joystick links, rechts „Nehmen/Ablegen“ + „Benutzen“; PC: WASD/Pfeile, E, Leertaste (Hinweise am Computer: `tasten.js`) |
| Stationen | Fass anstechen/wechseln, Spülbecken, Kranz & Tische, Küche (Halve Hahn, Bratfisch) |
| Zapfen | Nahansicht am Hahn: halten = Hahn auf, Daumen seitlich = Glas kippen, aufrichten = Krönchen. 2 Hähne |
| Tempo | Stange ~1,2 s, Kranz (11) Profi ~15 s, mit Doppelhahn ~8 s (echt: 40–60 s) |
| Pixel | Kneipe 320×240, Zapf-Nahansicht 192×144 |
| Alt | `public/zapf.js` + alte Theke fallen weg; ohne Spieler zapft Personal langsam (`sim/koebes.js`) |

## Schritte

1. ✅ Zapf-Nahansicht `public/schaenke/zapfen.js`, Kranz-Probe `public/schaenke/probe.js`, Szene `?szene=zapfen`
2. ✅ Kneipe top-down Solo: `kneipe.js` (Logik ohne DOM), `kmalen.js`, `schicht.js`, Befehl `schicht`, Szene `?szene=schicht`
3. ✅ Brauhaus + online zu 1–4: Lobby `public/client/brauhaus.js`, Protokoll `public/schaenke/netz.js`, Raum reicht `{t:'kn'}` weiter, Szene `?szene=brauhaus`, Tests `tests/schicht.test.mjs`

## Schwierigkeit: Spielerzahl × Brauhaus (`STUFE`, `stufe()` in `kneipe.js`, Namen `BRAUHAUS` in `sim/data.js`)

Ziele: Nr. 1 allein ist leicht. Jeder Mitspieler und jedes weitere Brauhaus macht es schwerer. Jedes neue Brauhaus bekommt die kleinste freie Nummer `b.nr`, ab Nr. 6 bleibt es gleich schwer. Beliebtheit +25 % je Nummer. Ab 3 Spielern zwei Zapfstellen.

Sterne-Grenzen (Punkte für 1 / 2 / 3 ⭐):

| Haus | 1 Spieler | 2 | 3 | 4 |
|---|---|---|---|---|
| 1 | 90 / 200 / 330 | 160 / 360 / 590 | 300 / 660 / 1090 | 410 / 900 / 1490 |
| 2 | 100 / 230 / 370 | 170 / 390 / 640 | 310 / 700 / 1150 | 420 / 940 / 1540 |
| 3 | 110 / 250 / 420 | 190 / 420 / 690 | 330 / 740 / 1220 | 440 / 970 / 1600 |
| 4 | 130 / 280 / 460 | 200 / 450 / 740 | 350 / 780 / 1290 | 450 / 1010 / 1660 |
| 5 | 140 / 300 / 500 | 210 / 480 / 780 | 370 / 820 / 1350 | 470 / 1040 / 1720 |
| 6 | 120 / 260 / 440 | 180 / 400 / 670 | 310 / 690 / 1130 | 390 / 860 / 1430 |

Gemessen mit Testspielern (`node tools/testspieler.mjs 40`): Durchschnitt Sterne und Gäste, die sauer gehen. Reaktionszeit und Absprache sind Annahmen, Zapfzeiten an der echten Nahansicht gemessen. Ersetzt keine echten Spieler.

| Typ | Haus | 1 Spieler | 2 | 3 | 4 |
|---|---|---|---|---|---|
| Anfänger | 1 | 2.3 ⭐ · 1.0 😠 | 2.0 ⭐ · 6.5 😠 | 1.9 ⭐ · 8.6 😠 | 1.5 ⭐ · 11.2 😠 |
| Anfänger | 2 | 2.1 ⭐ · 1.8 😠 | 1.7 ⭐ · 9.4 😠 | 1.7 ⭐ · 11.6 😠 | 1.4 ⭐ · 15.5 😠 |
| Anfänger | 3 | 1.9 ⭐ · 3.3 😠 | 1.6 ⭐ · 13.8 😠 | 1.1 ⭐ · 17.6 😠 | 1.1 ⭐ · 21.1 😠 |
| Anfänger | 4 | 1.7 ⭐ · 5.0 😠 | 1.2 ⭐ · 16.3 😠 | 1.0 ⭐ · 21.8 😠 | 1.0 ⭐ · 26.0 😠 |
| Anfänger | 5 | 1.4 ⭐ · 6.2 😠 | 1.1 ⭐ · 20.4 😠 | 1.0 ⭐ · 25.0 😠 | 0.9 ⭐ · 30.6 😠 |
| Anfänger | 6 | 1.3 ⭐ · 9.3 😠 | 1.0 ⭐ · 26.3 😠 | 0.8 ⭐ · 31.9 😠 | 1.0 ⭐ · 34.3 😠 |
| Gelegentlich | 1 | 2.8 ⭐ · 0.3 😠 | 2.8 ⭐ · 4.0 😠 | 2.1 ⭐ · 5.3 😠 | 2.0 ⭐ · 6.5 😠 |
| Gelegentlich | 2 | 2.8 ⭐ · 1.1 😠 | 2.4 ⭐ · 6.2 😠 | 2.0 ⭐ · 7.5 😠 | 2.0 ⭐ · 8.7 😠 |
| Gelegentlich | 3 | 2.2 ⭐ · 2.5 😠 | 2.0 ⭐ · 9.1 😠 | 2.0 ⭐ · 12.3 😠 | 1.9 ⭐ · 14.3 😠 |
| Gelegentlich | 4 | 2.0 ⭐ · 3.5 😠 | 2.0 ⭐ · 11.7 😠 | 1.9 ⭐ · 14.3 😠 | 1.6 ⭐ · 18.1 😠 |
| Gelegentlich | 5 | 2.0 ⭐ · 5.3 😠 | 1.9 ⭐ · 15.3 😠 | 1.9 ⭐ · 17.4 😠 | 1.6 ⭐ · 21.0 😠 |
| Gelegentlich | 6 | 1.9 ⭐ · 6.8 😠 | 1.7 ⭐ · 21.6 😠 | 1.4 ⭐ · 25.1 😠 | 1.4 ⭐ · 27.3 😠 |
| Geübt | 1 | 3.0 ⭐ · 0.2 😠 | 3.0 ⭐ · 0.9 😠 | 2.9 ⭐ · 4.0 😠 | 2.7 ⭐ · 4.5 😠 |
| Geübt | 2 | 3.0 ⭐ · 0.2 😠 | 3.0 ⭐ · 2.9 😠 | 3.0 ⭐ · 5.5 😠 | 2.6 ⭐ · 6.5 😠 |
| Geübt | 3 | 3.0 ⭐ · 1.6 😠 | 3.0 ⭐ · 6.1 😠 | 2.7 ⭐ · 8.9 😠 | 2.4 ⭐ · 9.3 😠 |
| Geübt | 4 | 2.9 ⭐ · 2.2 😠 | 3.0 ⭐ · 8.6 😠 | 2.4 ⭐ · 10.9 😠 | 2.1 ⭐ · 12.6 😠 |
| Geübt | 5 | 2.9 ⭐ · 3.5 😠 | 3.0 ⭐ · 11.3 😠 | 2.2 ⭐ · 14.4 😠 | 2.1 ⭐ · 14.3 😠 |
| Geübt | 6 | 2.8 ⭐ · 5.2 😠 | 2.6 ⭐ · 14.7 😠 | 2.0 ⭐ · 18.6 😠 | 2.0 ⭐ · 18.7 😠 |

## Grundrisse

`public/schaenke/grundrisse.js`: je Brauhaus ein eigener Raum (20×15, 5 Tische, 20 Plätze), ab Nr. 7 wiederholen sich 2–6. Felder nie fest verdrahten, sondern über `ORT` (Station → Felder) und `TISCHE` holen. Ansehen: `?szene=schicht&haus=1…6`.

| Nr. | Raum |
|---|---|
| 1 | alles an einer Theke |
| 2 | Theke als Insel mitten im Raum |
| 3 | Küche und Theke hinter der Wand |
| 4 | Theke als Ring, Pfanne in der Ecke |
| 5 | drei Kammern, enge Türen, Pfanne im Saal |
| 6 | lange Wege, Keller und Spüle im Hinterzimmer (Sterne-Grenzen ×0,8) |

## Sprüche

`public/schaenke/sprueche.js`, nach Anlass. Höchstens einer alle 2,5 s (eilige nach 1 s).

## Netz

- Das Handy des Köbes rechnet und schickt 10×/s ein Bild (≤ ~4 kB) an die Mitspieler. Mitspieler schicken ihren Platz (laufen ohne Verzögerung) und nummerierte Handlungen, bis sie bestätigt sind.
- Mitspieler weg: nach 8 s ohne Nachricht frei gegeben (Zapfstelle, Gläser, Kranz), kommt er wieder, spielt er weiter. Köbes weg: nach 15 s Ende, die Schicht zählt nicht.
- Einstieg unterwegs: Der Köbes meldet die laufende Schicht alle 3 s (`laeuft`). Brauhaus antippen → „🍻 Mitmachen“, jede Rolle, bis 4 Spieler (`dazu()` in `kneipe.js`). Der Andrang steigt sofort, die Sterne-Grenzen nur anteilig für die Restzeit. Wer rausfliegt, kommt so auf seinen alten Platz zurück. Nicht während der Einführung. Szene `?szene=mitmachen`.

Einführung beim ersten Start: `einfuehrung.js` (Uhr steht, ein Gast, Pfeil; `localStorage.ek_schicht_tut`).

## Zapfen (Physik, vereinfacht)

- Glas als Pixelmaske, gedreht um einen Punkt nahe der Öffnung. Füllung = die untersten Innenpixel nach Welt-y sortiert → Oberfläche bleibt waagrecht.
- Schaumanteil des Strahls: aufrecht ~55 %, schräg 40° ~8 %, plus Fallhöhe. Schaum fällt langsam zu Bier zusammen.
- Gut: Bier am Eichstrich (80 %), Krone 10–20 %, nichts übergelaufen. Kippen beim Absetzen kann überlaufen lassen.

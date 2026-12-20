# Jagd – Minigame (Entscheidungen)

Die Jagd wird ein eigenes Minigame wie die Theke des Köbes. Ergebnis wie bisher: 🍖 Wild (Nahrung), selten 🦊 Felle,
vom selben endlichen Wildbestand je Waldstück (`sim/jagd.js`).

| Thema | Entscheidung |
|---|---|
| Form | eigenes Fenster über der Karte wie die Theke (`theke.js`/`zapf.js` als Vorlage), aus dem Menü oder an der Jägerhütte |
| Rolle | **neue Rolle Jäger** 🏹: baut Jägerhütte und Schneiderei, eigene Aufgaben, Avatar je Epoche (Ubier-Jäger mit Fellumhang, Venator in der CCAA) |
| Jägerhütte | jagt weiter automatisch; das Minigame jagt im Revier einer Hütte zusätzlich. Beide ziehen vom selben Wildbestand ab |
| Grenze | Köcher: ein Jagdgang = 10 Pfeile für 5 🪵 |
| Steuerung | (neu) Wischen = umsehen im Panorama, Halten = zielen mit Zoom (Bogen spannt, Kreis wird grün), Loslassen = Schuss. Zu lange gehalten = Zittern. 📯 Lockruf lässt Wild stehen |
| Gefahr | Wolf/Bär erwischt dich: Jagdgang endet, die Hälfte der Beute ist weg, restliche Pfeile verloren |
| Server | Server würfelt die Tiere eines Jagdgangs aus dem Revier, Client meldet Treffer, Server prüft (Treffer ≤ Pfeile, Tier war da) |

## Tiere

| Tier | Verhalten | Beute |
|---|---|---|
| Hase | klein, flink | wenig Wild |
| Reh | scheu, flieht bei Fehlschuss | mittel |
| Hirsch | groß, selten | viel Wild, oft Fell, Geweih als Trophäe |
| Wildschwein | angekratzt stürmt es auf dich zu: schnell nachlegen | viel Wild |
| Auerochse | selten, golden, Meldung an alle | Riesenbeute |
| Wolf / Bär | Gefahr, muss getroffen werden | Fell, große Trophäe |

## Belohnung (Dopamin)

Combo-Serien ohne Fehlschuss steigern die Beute · Kopfschuss = „Volltreffer!“ mit Blitz und Ton (gibt Fell) ·
Zeitlupe mit Pfeil-Kamera bei weiten Schüssen · Trophäen und Rekorde (größter Hirsch, längste Serie), Geweihe an der Hütte ·
Meldung an alle im Online-Spiel.

## Schritte

1. ✅ Minigame (alle Tiere, Effekte, Köcher, Server-Prüfung) und Rolle Jäger. Dateien: `sim/jagdgang.js`, `public/jagdspiel.js`, `client/jagd.js`, Szene `jagd`
2. Trophäen an der Hütte, Aufgaben des Jägers, Wolfsrudel an der Stadt bei leerem Wald (in `sim/jagd.js`, nicht `events.js`)

## Umsetzung

| Teil | Wo |
|---|---|
| Befehle `jagd`, `schuss`, `biss`, `heim` | am Ende von `sim/commands.js` (mit Freigabe) |
| Tiere, Beute, Rekorde | `sim/jagdgang.js` (`TIER`, `KOECHER`) |
| Schnappschuss `jg` | `sim/net.js`: laufende Jagdgänge, Rekorde, Wild je Hütte (alle 5 s) |
| Spiel | `public/jagd/`: `welt.js` (Panorama-Ebenen), `tiere.js` (Aussehen, Verhalten, Trefferzonen), `spiel.js` (wischen = umsehen, halten = zielen, loslassen = Schuss; Zeitlupe, Lockruf, Unruhe) · Töne in `sfx.js` |

## Version 3: Action-Jagd von oben (Grill-Runde 3)

Panorama mit Zielfernrohr war zu träge. Neu, endlos bis die Pfeile weg sind:

| Teil | Umsetzung | Datei |
|---|---|---|
| Sicht | Pixel-Wald von oben, Handy hochkant, nach oben = tiefer (Tiefe 0–6, dunkler, wilder) | `jagd/welt.js`, `jagd/bild.js` |
| Steuerung | Daumen = Joystick (wenig = schleichen). Stehen = Bogen spannt und schießt von selbst (Salve) | `jagd/spiel.js` |
| Volltreffer | im goldenen Fenster des Rings tippen, oder unbemerkt treffen (Sichtkegel) | `jagd/spiel.js`, `jagd/tiere.js` |
| Spannung | Pfeile aufsammeln, 3 Herzen (0 = halbe Beute), Karten bei Stufe und Truhe, Jagdfieber ab Serie 5 | `jagd/spiel.js` |
| Kick | Beute springt raus und fliegt ins Zählwerk, Trefferstopp, Wackeln, Zeitlupe, goldene Tiere, weißer Hirsch, Musik wird schneller | `jagd/bild.js`, `jagd/ton.js` |
| Ausrüstung | an der Hütte für Felle: Bogen, Köcher, Lederwams, Jagdhund (gilt für die Stadt) | `sim/jagdgang.js` `ausrKauf` |
| Server | Zwischenstand höchstens 1×/s (`jz`), prüft Pfeile, Schaden je Pfeil, Tempo, Fell-Glück, Wild aus demselben Revier | `sim/jagdgang.js` |

## Schritt 2: Trophäen, Aufgaben, Wolfsrudel

| Teil | Umsetzung | Datei |
|---|---|---|
| Trophäen | Weißer Hirsch, golden, Auerochse, Bär, Wolf und Hirsch mit Volltreffer kommen je Hütte an die Wand (`G.jtro`). Sichtbar an der Hütte in der Stadt und als Trophäenwand im Hüttenfenster | `sim/jagdgang.js`, `draw/wasser.js`, `client/jagd.js` |
| Aufgaben | Hütte/Schneiderei bauen, 10 Tiere, 3 Hirsche, Tiefe erreichen, Felle lagern, Rudel vertreiben | `sim/quests.js` (`j_…`) |
| Wolfsrudel | Revier einer Hütte leer (< 1,5 Wild): selten kommen 3 Wölfe an die Stadt, reißen alle 12 s Nahrung, ziehen nach 150 s ab. Im Minispiel erscheint das Rudel gleich am Start, jeder erlegte Wolf vertreibt einen | `sim/jagd.js` `rudel`, `sim/jagdgang.js` `wolfWeg` |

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

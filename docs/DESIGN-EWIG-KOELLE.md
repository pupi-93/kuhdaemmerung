# Ewig Kölle – Design

Umbau von „Kuhdämmerung“ (AoE-Koop gegen das Frostnest) zu einem endlosen Städtebauspiel:
Die Spieler sind Köln und führen die Stadt von der Ubier-Siedlung bis heute – und darüber hinaus.

## Entscheidungen

| Thema | Entscheidung |
|---|---|
| Steuerung | Mischform wie Anno/Siedler: Bewohner arbeiten selbst, nur Sonderfiguren (Späher, Truppen bei Krisen) sind steuerbar |
| Gegner | Keine Fantasy-Gegner. Historische Ereignisse: Hochwasser, Überfälle, Seuchen, Brände, Missernten |
| Karte | Echte Kölner Topografie (Rhein, Rheininsel, Duffesbach, Uferterrasse), immer gleich |
| Epochen | Ubier → CCAA → Fränkisch → Mittelalter → Neuzeit → Industrie → Heute → Zukunftsepochen |
| Epochenwechsel | Historische Meilensteine (3–4 echte Bauwerke bzw. Ziele je Epoche) |
| Dauer | Endlos. Ein dauerhaftes Köln pro Raum, kein Partie-Ende |
| Offline | Die Zeit pausiert, solange niemand spielt |
| Scheitern | Köln geht nie unter, es gibt nur Rückschläge (Brand, Pest, Plünderung) |
| Koop | Frei wählbare Rollen (Baumeister, Händler, Feldherr, Priester …). Jeder darf alles, bekommt aber Aufgaben seiner Rolle vorgeschlagen |
| Bewohner | Volles SimCity, Werte werden aber je Epoche freigeschaltet (siehe unten) |
| Geschichte | Echte Namen und Bauwerke. Jeder Meilenstein zeigt 2–3 Sätze, was damals wirklich geschah |
| Altes Spiel | Wird ersetzt. Netzwerk, Durable Object, Speicherung und Renderer bleiben, `sim.js` wird neu geschrieben |
| Name | **Ewig Kölle**, Kühe bleiben als Easter Egg |
| Erster Wurf | Nur die Ubier-Epoche, um die Kernmechanik zu testen |

## SimCity-Werte je Epoche (Vorschlag)

| Wert | ab Epoche |
|---|---|
| Nahrung, Wohnraum | Ubier |
| Gesundheit, Sicherheit | Ubier |
| Wasser, Steuern, Zufriedenheit | CCAA |
| Glaube/Kultur | Fränkisch |
| Verkehr, Kriminalität | Mittelalter |
| Bildung, Industrie/Umwelt | Neuzeit / Industrie |

## Epoche 1: Ubier (38 v. Chr. – ~50 n. Chr.)

**Meilensteine (Tor zur CCAA):**
- Oppidum Ubiorum mit Holz-Erd-Wall
- Ubier-Altar (Ara Ubiorum), braucht römische Waren
- Rheinhafen
- 1.000 Einwohner
- Auslöser für den Aufstieg: Agrippina wird 15 n. Chr. hier geboren

**Ereignisse:**

| Ereignis | Wirkung | Gegenmittel |
|---|---|---|
| Rheinhochwasser | überflutet ufernahe Felder | Dämme, höher gelegene Bauten |
| Germanen-Überfall (Sugambrer) | Angriff von rechtsrheinisch | Krieger zusammenrufen, Wall |
| Missernte | Nahrung knapp | Vorräte, Handel |
| Römischer Händler | Tausch gegen römische Waren | wird für den Altar gebraucht |

## Offene Punkte

- Endlosspiel braucht Abwechslung: Ereignisse zufällig in Reihenfolge und Stärke?
- Solo-Modus: übernimmt ein Spieler alle Rollen?
- Kartengröße und -maßstab für das echte Köln (heute 80×120 Felder)
- Inhalte der Zukunftsepochen

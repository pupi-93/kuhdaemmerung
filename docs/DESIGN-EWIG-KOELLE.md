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
| Spieler | 1–5 pro Köln. Einstieg jederzeit per Raumcode, auch lange nach dem Start. Jeder behält seinen Platz dauerhaft |
| Offline | Köln läuft, sobald mindestens ein Spieler online ist. Ist niemand da, pausiert die Zeit |
| Scheitern | Köln geht nie unter, es gibt nur Rückschläge (Brand, Pest, Plünderung) |
| Koop | Frei wählbare Rollen (Baumeister, Händler, Feldherr, Priester …). Jeder darf alles, bekommt aber Aufgaben seiner Rolle vorgeschlagen |
| Bewohner | Volles SimCity, Werte werden aber je Epoche freigeschaltet (siehe unten) |
| Geschichte | Echte Namen und Bauwerke. Jeder Meilenstein zeigt 2–3 Sätze, was damals wirklich geschah |
| Altes Spiel | Wird ersetzt. Netzwerk, Durable Object, Speicherung und Renderer bleiben, `sim.js` wird neu geschrieben |
| Name | **Ewig Kölle**, Kühe bleiben als Easter Egg |
| Erster Wurf | Nur die Ubier-Epoche, um die Kernmechanik zu testen |

## Vorbilder: was wir übernehmen

| Spiel | Übernehmen |
|---|---|
| Cities Skylines | Zonen (Wohnen, Gewerbe, Handwerk) ausweisen, Straßen frei ziehen, Infos als Kartenansichten (Wasser, Gesundheit …) |
| Siedler | Warenketten zu Fuß: Träger bringen Waren sichtbar über die Straßen (Getreide → Mühle → Bäcker) |
| Anno | Bevölkerungsstufen: Häuser steigen auf, wenn ihre Bedürfnisse erfüllt sind. Handel mit fremden Händlern |
| Age of Empires | Epochenwechsel als großer Moment |
| Rome: Total War | Kampf bei Überfällen und Militäreinsätzen (siehe Abschnitt Kampf) |

Zusammenspiel: Die Spieler weisen eine Zone aus, Häuser entstehen dort von selbst (Cities Skylines).
Ein Haus steigt auf eine höhere Stufe (Anno), sobald die Siedler-Warenketten es mit allem versorgen, was es braucht.

## Kampf (nach Rome: Total War)

| Punkt | Entscheidung |
|---|---|
| Ort | Auf der Stadtkarte, ohne Ladebildschirm. Das Gelände zählt (Rhein, Hügel, Wall) |
| Einheiten | Regimenter mit 10–30 Mann statt Einzelfiguren |
| Aufstellung | Vor der Schlacht stellt man die Regimenter auf, die Richtung zieht man per Wischgeste |
| Formationen | Linie, Keil, später Schildkröte (ab CCAA), je Epoche neue |
| Moral | Flankenangriffe und Verluste senken die Moral, bei zu wenig Moral flieht das Regiment |
| Tempo | Zeitlupe während der Schlacht, damit man am Handy steuern kann |
| Kommando | Wer ein Regiment rekrutiert, führt es. Ist der Besitzer offline, übernimmt ein Spieler mit der Feldherr-Rolle. Gibt es keinen, hält das Regiment seine Stellung |
| Herkunft | Regimenter werden aus Einwohnern rekrutiert und fehlen solange der Wirtschaft |

## Late-Game-Ziele

### 1. Der Dom (epochenübergreifend)

Bau in Abschnitten über mehrere Epochen, wie historisch 1248–1880:

| Abschnitt | Epoche | Historisch |
|---|---|---|
| Grundstein + Chor | Mittelalter | 1248 Grundsteinlegung durch Konrad von Hochstaden, Chorweihe 1322 |
| Südturm-Stumpf + Baukran | Mittelalter → Neuzeit | Baustopp ~1560, der Kran bleibt rund 300 Jahre als Wahrzeichen stehen |
| Langhaus + Türme | Industrie | Weiterbau ab 1842, Vollendung 1880 |

Jeder Abschnitt braucht Ressourcen seiner Epoche. Der fertige Dom bringt viele Weltrang-Punkte.

### 2. Welthauptstadt

- **Weltrang-Punkte** aus Einwohnern, Handel, Kultur und Wahrzeichen
- Es gibt eine Rangliste fiktiver Rivalen (Rom, Paris, London, Konstantinopel …), die sich je Epoche weiterentwickeln
- Platz 1 bedeutet: Köln ist Welthauptstadt. Danach geht es darum, den Platz zu halten (Endlosspiel)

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

## Rolle Köbes und Zufriedenheit

Der Köbes (Kellner im Kölner Brauhaus) sorgt mit Bier und Festen für die Zufriedenheit der Bürger. Lustig im Ton, ernst in der Wirkung.

| Punkt | Umsetzung |
|---|---|
| 😊 Zufriedenheit | Je Haus aus Nahrung (35 %), Wasser (20 %), Sicherheit (20 %) und Geselligkeit (25 %); Hunger = 0, Flut zieht ab |
| Wirkung | Unter 25 %: kein Zuzug (ab 40 Einwohnern), Bewohner ziehen weg. Ab 75 %: doppelter Zuzug. Häuser steigen schneller auf, je zufriedener |
| 🍺 Schänke | 2 🌾 → 3 🍺 Cervesia, Geselligkeit im Umkreis 7, solange Bier im Speicher ist. Große Langhäuser brauchen Geselligkeit |
| 🍺 Runde schmeißen | 12 Bier: 90 s lang +25 % Zufriedenheit, danach 150 s Pause |
| Sprüche | Alle 3–6 Minuten ein Köbes-Spruch auf Kölsch, Vorschläge der Rolle im Köbes-Ton |
| Geschichte | Germanen brauten Bier, die Römer nannten es Cervesia. Den Köbes gibt es erst viel später: ein Augenzwinkern |

## Steuerung: Vogelflug

Man fliegt als Vogel über Köln und führt von oben Regie. Die Steuerung ist aus dem Köln-Heli übernommen (Modus 📱 LENKRAD), die Grafik bleibt die Iso-Grafik.

| Punkt | Umsetzung |
|---|---|
| Lenken | Standard: Daumen zeigt die Richtung. Wahlweise Neigen (Murmel) oder Lenkrad wie im Heli |
| Höhe | Rechter Schieber (Lenkrad: Daumen/Kippen); Höhe = Zoom |
| Tempo | Wie weit der Daumen draußen ist (Lenkrad: rechter Schieber); Sturzflug macht schnell |
| Kamera | Folgt weich und schaut voraus; die Karte dreht sich beim Fliegen nie |
| Regie | Kurz tippen wählt aus; beim Bauen hält der Vogel an |
| Mitspieler | sehen sich gegenseitig als Vögel (4× pro Sekunde, nicht gespeichert) |
| Vögel | Adler, Eule, Schleiereule, Schwalbe, Taubos, je mit eigenem Flugverhalten |

## Technik-Änderungen am Server (`src/room.js`)

| Heute | Neu |
|---|---|
| Läuft nur, wenn alle Spieler online sind | Läuft, sobald einer online ist |
| Kein Beitritt nach dem Start | Beitritt jederzeit, maximal 5 Plätze |
| Räume ohne Verbindung werden gelöscht | Köln wird dauerhaft gespeichert, nie automatisch gelöscht |
| Spielstand mit ~1 KB, 10-mal pro Sekunde | Nur Warenströme und Regimenter senden, Träger-Figuren rechnet das Handy selbst |

## Offene Punkte

- Endlosspiel braucht Abwechslung: Ereignisse zufällig in Reihenfolge und Stärke?
- Solo: Ein Spieler bekommt die Vorschläge aller Rollen?
- Kartengröße und -maßstab für das echte Köln (heute 80×120 Felder)
- Inhalte der Zukunftsepochen

# Stadtbild: Wahrzeichen an ihren echten Orten

Ziel über alle Episoden: Wenn wir in der Gegenwart ankommen, steht Köln so da, wie es tatsächlich gebaut wurde. Am Ende steht Kölns historisches Stadtbild auf der Karte. Wahrzeichen sind deshalb **nur auf festen Bauplätzen** baubar.

## Entscheidungen

| Thema | Entscheidung |
|---|---|
| Maßstab | 1 Feld ≈ 25 m |
| Daten | `SITES` und `MAUER` in `public/sim/data.js` (Koordinaten der 192er-Karte = alte 96er + 48) |
| Bauen | Wahrzeichen nur genau auf ihrem Platz (`siteErr`), beim Ziehen rasten sie dort ein (`view.js` `ghostAt`) |
| Plätze nicht reserviert | Bis das Wahrzeichen dran ist, darf dort alles stehen (Häuser, Wege, Wald) |
| Selbst abreißen | Der Platz muss vor dem Bau frei sein. Gebäude, Wege und Wald muss der Spieler selbst mit Abreißen entfernen. Sonst meldet das Spiel „Erst abreißen“. Mauer und Wall am Platz bleiben stehen (Nordtor, Römerturm). Wasser blockiert |
| Sichtbar | Plätze ohne ihr Wahrzeichen: orange gestrichelter Umriss mit Symbol (immer, auch über alten Gebäuden); Mauerlinie: orange Felder, wo noch keine Mauer steht (ab Epoche CCAA) |
| Mauer-Meilenstein | 90 % der Mauerlinie sind Wall/Tor (Lücken für Wald, Lehm, alte Gebäude) **und** Nordtor und Römerturm stehen |

## Lage der Römerstadt auf unserer Karte

Norden oben, der Rhein im Osten. Die Rheininsel liegt bei alt y 34–54 vor dem Ufer, das Oppidum der Ubier (Episode 1) hat seinen Wall bei alt x 33–55, y 26–55.

| Bezug | Historisch | Auf der Karte (alte Koordinaten) |
|---|---|---|
| Ostmauer | am Rheinufer, hinter dem Hafen-Rheinarm und der Insel | x = 55, schon heute der Ostwall des Oppidums |
| Nordmauer | Höhe Dom (Komödienstraße/Burgmauer), Nordrand des Oppidums | y = 26, wie der Nordwall des Oppidums |
| Südmauer | am Duffesbach (Blaubach/Mühlenbach) | y = 62, knapp nördlich des Bachs |
| Westmauer | ca. 1 km westlich des Rheins (St.-Apern-Straße) | x = 19 |
| Größe | ca. 1 km × 1 km, 96,8 ha, 3,9 km Mauer | 37 × 37 Felder ≈ 925 m, 144 Felder Mauerlinie |
| Insel | lag vor der Stadtmitte, dazwischen der Hafen | Insel y 34–54 ≈ Mitte der Ostmauer |

## Feste Bauplätze

| Wahrzeichen | Größe | Platz (alt) | Begründung |
|---|---|---|---|
| 🏰 Nordtor | 2×2 | x 44–45, y 25–26, auf der Nordmauer | Porta Paphia am Domplatz, ca. 250 m westlich des Rheinufers, neben der alten Nord-Süd-Straße (x 46, Cardo) |
| 🗼 Römerturm | 1×1 | x 19, y 26, Nordwestecke | Eckturm an der Zeughausstraße, steht noch heute |
| 🏛️ Praetorium | 3×3 | x 52–54, y 39–41, an der Ostmauer | Statthalterpalast am Rhein, gegenüber dem Nordteil der Insel, heute unter dem Rathaus (ca. 350 m südlich des Doms) |
| 🛕 Kapitol | 2×2 | x 49–50, y 57–58, Südostecke | Kapitolstempel auf der Anhöhe, heute St. Maria im Kapitol, ca. 150 m vom Rhein, nahe dem Südende der Insel |

Alle Plätze sind im neuen Spiel, im Stand `CCAA-2026-12-16` und im Endstand von Episode 1 frei.

## Später (Umsetzung)

- Weitere Wahrzeichen bekommen ihren Platz in `SITES`: Eifelwasserleitung (von Westen durch die Westmauer), Thermen, Hafen, später Dom, Groß St. Martin (auf der Insel), Rathaus.
- Maßstab: Die Karteninsel ist mit 20 Feldern (500 m) kürzer als die echte (ca. 1 km); sie wird nicht verändert, damit Episode 1 gleich bleibt.

## Wahrzeichen je Epoche

| Epoche | Wahrzeichen (echter Ort) |
|---|---|
| CCAA (Episode 2) | Römermauer mit Nordtor (Porta Paphia, heute an der Westseite des Doms), Römerturm (Nordwestecke), Praetorium am Rhein (heute unter dem Rathaus), Kapitol auf dem Hügel im Südosten (heute St. Maria im Kapitol), Eifelwasserleitung von Westen |
| Spätantike | Rheinbrücke und Kastell Divitia (Deutz, um 310) |
| Mittelalter | Mauer von 1180 im Halbkreis mit Eigelsteintor (Norden), Hahnentor (Westen), Severinstor (Süden), Bayenturm (Süden am Rhein); romanische Kirchen (u. a. St. Gereon, St. Pantaleon, Groß St. Martin, St. Aposteln) |
| Gotik bis heute | **Kölner Dom** (1248 begonnen, 1560 Baustopp, 1842 weitergebaut, 1880 fertig), Gürzenich, Rathausturm; später Hohenzollernbrücke, Ringe |

## Rolle Dombaumeister

| Punkt | Entscheidung |
|---|---|
| Wann | Erst in der Episode, in der der Dombau beginnt (1248) |
| Aufgabe | Ganz für den Dom da: Steine (Trachyt vom Drachenfels), Bauhütte, Kran, Bauabschnitte, Geld/Spenden |
| Name | offen – historisch heißt das Amt „Dombaumeister“ (erster: Meister Gerhard) |
| Idee | Der Dom ist ein Projekt über mehrere Episoden: Baustopp 1560 (der Kran bleibt 300 Jahre auf dem Südturm stehen), Fertigstellung erst 1880 |

# Weltkarte: das Rheinland um Köln – Entscheidungen

Ziel: Die Spieler verlassen die Stadt und handeln auf einer Karte des Rheinlands. Vorbild sind Browserspiele mit Dörfern und Truppenzügen, übernommen wird nur die Mechanik.
**Köln zuerst:** Alle bauen weiter gemeinsam an einem Köln, die Episoden laufen dort weiter.

## Entscheidungen

| Thema | Entscheidung |
|---|---|
| Kern | Die Stadt bleibt Kern, die Karte liefert Beute, Handel und Bedrohung |
| Spielweise | gemeinsame Abende: Truppen brauchen Minuten (nahes Lager ca. 1, höchstens 8), die Welt pausiert ohne Spieler |
| Bestehende Kölns | bekommen die volle Karte. Überfälle kommen dann von Lagern, gleich stark und gleich oft, solange niemand etwas dagegen tut |
| Einstieg | Karte sofort offen: erst spähen und Waren schicken, mit dem Wachposten angreifen, ab der Colonia neue Dörfer |
| Rollen | ⚔️ Feldherr: spähen, angreifen, plündern. ⚖️ Händler: Waren schicken und tauschen. Rollensperre bleibt |
| Überfälle | hart, aber die ganze Anreise über sichtbar; eigene Truppen können umkehren |
| Kämpfe | auf Köln live auf der Stadtkarte, gegen Lager und neutrale Orte vom Server berechnet, mit Bericht |
| Weitere Dörfer | gehören Köln gemeinsam, voll baubar. Ein Vogt besetzt Betriebe, repariert, hält Regimenter auf Posten; er baut und rekrutiert nichts |
| Ziel | ein Rheinland-Ziel je Epoche (Ubier: alle Lager am rechten Ufer besiegen), danach endlos |
| Karte und Episoden | die Karte wächst mit, z. B. Kastell Deutz, Franken, Schlacht von Worringen 1288 |

## Handel und Spähen (Etappe 3a)

| Thema | Regel |
|---|---|
| Tauschen | Händler wählt Ort, Angebot und Zahl der Karren. Die Waren gehen sofort mit, getauscht wird bei der Ankunft, der Ertrag kommt mit den Karren zurück |
| Karren | 2 von Anfang an, Marktplatz und Rheinhafen je +2 |
| Kurs | je Ort 75–140 %, gilt 12–18 Min. Bekannt ist er erst, wenn ein Späher oder Karren dort war. So helfen sich Feldherr und Händler |
| Spähen | Feldherr, 5 🐟 je Späher, höchstens 2 gleichzeitig. Orte: Kurs. Lager: Stärke des nächsten Überfalls |
| Umkehren | auf dem Hinweg jederzeit, die Waren kommen zurück |
| Berichte | 📜 auf der Karte, für alle, die letzten 20 |

## Lager und Überfälle (Etappe 3b)

| Thema | Regel |
|---|---|
| Überfall der Sugambrer | Zufall und Stärke wie bisher. Er zieht jetzt sichtbar von einem der 4 Lager los (1–4 Min.) und trifft an der Furt ein, die dem Lager näher liegt: Sieg = südlich, sonst nördlich |
| Geschwächtes Lager | schickt weniger Haufen, unter 35 % Stärke gar keine. Trifft der Zufall so ein Lager, fällt der Überfall aus. Erholt sich in 30 Min. von selbst |
| Bataver, Franken | Zeitplan der Epoche 2 bleibt, der Zug zeigt ihn nur an |
| Feldzug | Feldherr mit Wachposten wählt Regimenter. Sie fehlen in Köln, bis sie zurück sind, und können auf dem Hinweg umkehren |
| Angreifen | zerstört das Lager bei Sieg, volle Beute. Bei Niederlage kommen nur wenige heim |
| Plündern | halbe Beute, wenig Verluste, schwächt das Lager. Reiter zählen 1,4-fach |
| Aussicht | wird angezeigt, sobald ein Späher oder Heer dort war, und kann veraltet sein. ±10 % Glück |
| Rheinland-Ziel | jedes Lager einmal besiegt: Belohnung und Geschichtstext, danach endlos |

## Etappen

| Etappe | Inhalt | Stand |
|---|---|---|
| 1 Fundament | Orte, Weltuhr, Züge, Speichern, Raum-Test mit mehreren Spielern | ✅ nichts sichtbar |
| 2 Weltkarte | Rheinland mit Koordinaten, Ort antippen, Wechsel Stadt ↔ Karte | ✅ nur ansehen, Szene `weltkarte` |
| 3a Handel, Spähen | Karren tauschen in 9 Orten, Späher, Umkehren, Berichte, Weltnachricht | ✅ Szene `handel` |
| 3b Lager | Überfälle ziehen sichtbar von Lagern los, Lager angreifen und plündern, Rheinland-Ziel | ✅ Szene `lager` |
| 4 Dörfer | gründen und erobern, Übersicht, Schnellwechsel, Vogt | offen |
| später | eine Stadt pro Spieler (jeder Ort mit Stärke und Mangel, Rollensperre fällt weg, Aufstieg ab weniger Einwohnern, verlassene Städte schlafen), Angriffe aufeinander pro Spiel einstellbar | zurückgestellt |

Vor „eine Stadt pro Spieler“ beachten: Ist ein Raum voll, übernimmt ein Neuer heute den am längsten leeren Platz (`src/room.js`). Er würde dann eine fremde Stadt erben.

## Technik

| Thema | Umsetzung |
|---|---|
| Daten | `public/sim/welt-data.js`: Orte (Gitter 100×100, 1 Feld ≈ 2,5 km, Köln 50\|50) und alle Balancing-Werte |
| Welt | `public/sim/welt.js`: `w={v,time,nid,zuege,staedte}`, jede Stadt ist ein eigenes `G` |
| Weltuhr | läuft gleichmäßig; Zeitlupe bremst nur die Schlacht in der Stadt, Pause hält die ganze Welt an |
| Züge | `losschicken`, `umkehren`, `wo` (Ort unterwegs, auch für den Client). Was am Ziel passiert, steht je Art in `ANKUNFT` |
| Karte | `public/draw/rheinland.js`: Flüsse, Gegenden, Straßen (Ubier: Pfade, ab Colonia gepflastert), folgt der Jahreszeit. Der Rhein liegt neben den Orten etwas weiter östlich als in echt, damit das Ufer stimmt. `public/client/weltkarte.js`: Bedienung; die Landschaft ist ein vorgezeichnetes Bild. Solange die Karte offen ist, wird die Stadt nicht gezeichnet. In Etappe 2 gehen dafür keine Nachrichten übers Netz |
| Speichern | Köln bleibt unter `G` bzw. `ek_solo` im alten Format, die Welt liegt daneben (`W` bzw. `ek_welt`), weitere Städte als `G:<ort>`. Alte Stände laden ohne Umzug, auch der alte Code findet sein Köln |
| Ein Raum | eine Welt = ein Durable Object, weil die Wachzeit der Engpass ist (5 volle Städte: ca. 1,5 ms je 50-ms-Schritt) |
| Neutrale Orte, Lager | nur kleine Datensätze, eine volle Stadt entsteht erst bei Übernahme |
| Regeln der Reisen | `public/sim/reisen.js`: `weltBefehl` nimmt alle Befehle an (Stadtbefehle gehen weiter an `command`), `ANKUNFT.handel`, `ANKUNFT.spaeh`. Der Kurs liegt in `w.orte` nur auf dem Server, `w.wissen` ist das, was die Spieler davon erfahren haben |
| Lager | `public/sim/lager.js`: `w.lager[k]={s,b,t}` (fehlt = unberührt). `nextEvent()` setzt `evs.zieht=1`, wenn eine Welt da ist (`G._w`), der Zug ersetzt die 30 s Vorwarnung, `startRaid()` nutzt `evs.furt` und `evs.rs`. Die Stadt allein (Tests) läuft wie früher |
| Netz | Weltdaten (`t:'w'`, `weltSnap`) nur bei Änderung senden, die Bewegung zeichnet der Client aus `t0` und `dur` |

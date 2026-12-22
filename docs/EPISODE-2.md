# Episode 2: Colonia (CCAA) – Entscheidungen

Stand nach dem Feedback zu Episode 1 (Ubier, Ziel 1.000 Einwohner).
Eine Episode ist eine Epoche. Am Ende kommt ein Rückblick, danach geht es auf demselben Köln weiter.

## Feedback zu Episode 1

| Punkt | Urteil |
|---|---|
| Schwierigkeit (1.000 Einwohner) | genau richtig für eine Episode, Balance bleibt |
| Spielspaß | gut |
| Strategie | zu wenig: Es war unklar, was richtig oder falsch war |
| Bilder / UI | zu wenig Bilder, alles Emojis, zu klein |
| Rollen | Antippen soll eine Übersicht der Aufgaben zeigen, Pixel-Avatare |
| Knöpfe | großes Bild (entscheidet), kleine Schrift |

## Oberfläche

| Thema | Entscheidung |
|---|---|
| Knöpfe | **alle** Knöpfe: großes Bild, kleine Schrift. Gebäude zeigen ihr echtes Spielbild, Wege/Zonen/Wall als Pixel Art, der Rest als großes Emoji |
| Rolle antippen | öffnet erst die **Rollenübersicht**: großer Avatar, „Jetzt wichtig“, Aufgaben mit Fortschrittsbalken, was die Rolle bauen darf (als Bilder), Knopf „Rolle übernehmen“ |
| Baustil | **je Epoche ein Thema** für alle Betriebe und Stadtgebäude, wechselt mit der Epoche von selbst: Ubier = Holz und Stroh, Colonia = Putz, Ziegel, Säulen (`public/draw/themen.js`). Wohnhäuser wandeln sich über ihre Stufe |
| Avatare | Pixel Art, **historisch, je Epoche ein eigener Avatar** (Köbes bleibt Köbes) |
| Strategie | **Etappen-Plan** (nur im Menü 🏛️ Kampagne, nicht dauerhaft auf der Karte) und **Zuzug-Check** (✅/❌ Nahrung, freie Wohnzone, Arbeit, Zufriedenheit, Beliebtheit) |
| Etappen | geben eine **kleine Belohnung** (Waren + Geschichtstext) |
| Rückblick | am Ende der Epoche, mit **Verlaufskurve** der Einwohner (Ereignisse markiert) |

### Avatare

| Rolle | Epoche 1 (Ubier) | Epoche 2 (CCAA) |
|---|---|---|
| 📐 Baumeister | Ubier-Zimmermann | Architectus |
| ⚖️ Händler | Ubier-Händler | Mercator |
| ⚔️ Feldherr | Ubier-Krieger | Legat |
| 🔥 Priester | Priester der Ara Ubiorum | Pontifex |
| 🍺 Köbes | Köbes (Augenzwinkern) | Köbes |

## Übergang zu Epoche 2

| Thema | Entscheidung |
|---|---|
| Spielstand | Das Köln vom Ende der Episode 1 bleibt **unverändert** erhalten (`saves/episode-1-ende.json`, siehe `docs/EPISODE-1.md`) |
| Karte | wächst auf das **Doppelte: 192×192**. Das alte Köln liegt in der Mitte, die Karte erweitert sich drumherum |
| Ziel | **10.000 Einwohner** bei gleicher Spielzeit wie Episode 1 (CCAA hatte bis zu 20.000); erreichbar, weil Domus und Insula viel mehr Leute fassen |

## Epoche 2: Meilensteine

| Meilenstein | Historisch |
|---|---|
| Römische Stadtmauer mit Nordtor | Steinmauer mit Toren, das Nordtor steht heute am Dom |
| Eifelwasserleitung | Aquädukt aus der Eifel (ca. 80 n. Chr.) |
| Praetorium | Palast des Statthalters am Rhein (heute unter dem Rathaus) |
| Kapitol + Thermen | Tempel auf dem Kapitolshügel (heute St. Maria im Kapitol) und öffentliche Bäder |

## Epoche 2: neue Mechaniken (alle für die nächste Episode)

| Mechanik | Inhalt |
|---|---|
| Wassernetz | Aquädukt → Leitungen → Brunnen/Thermen; Wasser wird verlegt statt einzelner Brunnen |
| Römische Hausstufen | Langhaus → Domus → Insula, brauchen Wein, Öl, Glas |
| Straßenraster | Cardo und Decumanus als Hauptachsen, Raster gibt Bonus |
| Bessere Straßen und Brücken | Pflasterstraßen (schneller), Brücken bauen |
| Transport | Esel und Karren als Träger, Pferde |
| Reiterei | Pferde auch für Kampfeinheiten |
| Jagd | Jäger im Wald: Wild als Nahrung, seltene Felle als Handelsware und Rohstoff (z. B. für Kleidung) |

## Epoche 2: Ereignisse

| Ereignis | Wirkung |
|---|---|
| Bataveraufstand (69/70 n. Chr.) | großer Angriff mit Reiterei, die Mauer sollte vorher stehen |
| Frankeneinfälle | wiederkehrende Überfälle über den Rhein |
| Brand | dichte Insulae können brennen |
| Seuche | schlechtes Wasser macht krank |

## Bauplan (Reihenfolge)

1. Oberfläche: Bildknöpfe, Pixel-Avatare, Rollenübersicht, Kampagne mit Etappen und Zuzug-Check, Rückblick
2. ✅ Übergang: Karte 192×192 um den bestehenden Spielstand (Mitte Feld für Feld gleich, alte Stände werden beim Laden umgezogen). Epoche-2-Inhalte folgen
3. Meilensteine und Hausstufen Domus/Insula, neue Waren (Wein, Öl, Glas, Fell, Kleidung)
4. ✅ Straßen, Brücken, Esel/Karren (Reiterei offen): 🧱 Pflaster (2 🪨/Feld, Träger ×1,8), Brücken über Bach und Rheinfurt, Raster (Cardo x 94, Decumanus y 91, alle 4 Felder in der Mauer; Haus an Rasterstraße +5 %, an Hauptachse +8 %, gepflastert +2 % Zufriedenheit, ab CCAA), 🫏 Eselstall (4 Esel, ×1,6, 1 🌾/30 s) und 🛒 Wagnerei (3 Karren, ×2,5, nur auf ≥80 % Pflaster, 1 🪵/30 s), Reichweite 12. Szene `strassen`
5. Wassernetz und Jagd
6. Ereignisse Bataveraufstand, Franken, Brand, Seuche
   - ✅ Reiterei, Bataveraufstand, Frankeneinfälle, Brand (siehe unten). Seuche und Jagd offen

## Offen

- Grenzen auf dem Handy: 192×192 = 4× so viele Felder; Boden-Vorrendern und Wegsuche müssen mitwachsen

## Umgesetzt: Reiterei, Bataveraufstand, Franken, Brand

Alles ab `G.era>=1`. Zahlen in `data.js` (`REITER`, `RAIDK`, `WARN2`, `FIRE`), Ablauf in `combat.js` und `events.js` (`epoche2`).

| Thema | Regel |
|---|---|
| Stall 🐎 | Rolle Feldherr, besetzt: 3 🌾 aus dem Speicher → 1 Pferd je 36 s (bis 8). Pferdezahl nur auf dem Server sichtbar, Meldung bei 4 |
| Reiter-Regiment | Hat ein besetzter Stall ≥ 4 Pferde, wird das nächste Regiment am Wachposten ein Reiter-Regiment (10 Reiter, verbraucht 4 Pferde). Tempo ×1,8, ×1,45 gegen Fußvolk (×0,85 gegen Linie), Angriff drückt die Moral. Wall und Tor brechen sie nur zu 40 % |
| Bataveraufstand | 15 Minuten nach Beginn der Epoche, **2 Minuten Vorwarnung** (Meldungen bei 120/60/30 s mit Stand der Mauer). 4–8 Haufen, mindestens die Hälfte Reiter, wächst mit der Einwohnerzahl |
| Frankeneinfälle | danach wiederkehrend (Abstand 7–11 Min., kürzer mit jedem Einfall), 45 s Vorwarnung, Stärke steigt mit `G.frank`, ab dem 3. Einfall mit Reitern |
| Brand | alle 5–9 Min. in der dichtesten Domus/Insula (≥ 3 Nachbarhäuser). Schaden, Funkenflug auf Nachbarn. Brunnen (Thermen ×2, Wasserleitung ×3) und **besetzte** Wachposten löschen und bremsen den Funkenflug |
| Szenen | `?szene=reiterei`, `?szene=brand` |

Bekannt: Flammen sind nicht gezeichnet (nur Lebensbalken und Meldung). `net.js`/`sync.js` tragen ein Feld `reit` je Regiment mit.

## Umgesetzt: Pfeile der Türme, Posten halten

| Thema | Regel (Zahlen in `data.js`: `TURM`, `AGGRO`) |
|---|---|
| Türme | Besetzter Wachposten (Reichweite 7), Römerturm (9) und Nordtor (8) schießen alle ~1,4 s Pfeile, sichtbar als Flugbogen (`draw/pfeile.js`, Schnappschuss-Feld `ar`). Ersetzt den unsichtbaren Dauerschaden des Wachpostens (Reichweite 3,5 → 7) |
| Posten | Der Zielpunkt eines Regiments ist sein Posten. Ein Feind näher als 6 Felder am Posten wird automatisch angegriffen, Verfolgung höchstens 10 Felder vom Posten weg, danach geht es selbst zurück. Neuer Befehl verschiebt den Posten. Fliehende greifen nicht an |
| Aggro | Feinde im Überfall laufen auf ein eigenes Regiment in 5 Feldern zu, statt nur aufs nächste Gebäude |
| Szene | `?szene=posten` |

### Haltungen (wie Age of Empires)

Je Regiment im Radialmenü wählbar (`STANCE` in `data.js`, Befehl `stance`): 🛡️ **Verteidigen** (Standard, Aggro 6 / Leine 10), ⚔️ **Angreifen** (11 / 20), ⛰️ **Stellung halten** (greift nie von sich aus an, bleibt stehen). Der Posten ist der Zielpunkt; beim gewählten Regiment zeigt eine Fahne und ein gestrichelter Kreis den Aggro-Radius.

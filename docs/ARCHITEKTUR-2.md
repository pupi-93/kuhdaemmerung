# Architektur-Upgrade für Episode 2 – Entscheidungen

Ziele: ruckelfrei, gutes Netzwerk, gute Deploy-Pipeline, sparsam mit Claude-Limit und Cloudflare-Gratisplan.

## Ausgangslage

| Befund | Problem |
|---|---|
| `client.js` 72 KB, `sim.js` 55 KB, je eine dichte Datei | jede Session liest alles (viele Tokens), parallele Sessions ändern dieselbe Datei → Merge-Konflikte |
| keine `CLAUDE.md` | jede Session muss den Code neu verstehen |
| keine Tests | Fehler fallen erst im Spiel auf |
| Canvas 2D | ruckelt beim Zoomen/Drehen, bei vielen Gebäuden und auf älteren Handys; Karte 192×192 hat 4× so viele Felder |
| 3 Sessions gleichzeitig, alle pushen auf `main` | Konflikte, ungetestete Stände gehen live |

## Entscheidungen

| Thema | Entscheidung |
|---|---|
| Workflow | **Branch + Vorschau**: jede Session auf eigenem Branch mit eigener Vorschau-Welt, Merge nacheinander, Tests müssen grün sein |
| Release | **sofort bei `main`** (wie bisher), aber nur, wenn die Tests grün sind |
| Grafik | **WebGL**: Zeichnen auf der Grafikkarte, Optik bleibt gleich |
| Cloudflare | **Gratisplan bleibt**: Server sparsamer machen |
| Code | **Module + Tests + `CLAUDE.md`**, kein TypeScript |
| Spürbar | Claude-Limit und Cloudflare-Grenzen; Netzwerk läuft gut, nur Verzögerung beim Bauen/Bedienen |

## Code: Module

| Heute | Neu (Beispiel) |
|---|---|
| `public/client.js` | `net.js` (Online/Solo), `input.js` (Finger, Maus, Tasten), `ui/buttons.js`, `ui/roles.js`, `ui/campaign.js`, `ui/theke.js`, `ui/tips.js`, `fly.js` (Vogelflug), `main.js` |
| `public/sim.js` | `sim/data.js` (Gebäude, Waren, Texte), `sim/map.js`, `sim/economy.js`, `sim/houses.js`, `sim/combat.js`, `sim/quests.js`, `sim/koebes.js`, `sim/index.js` |
| `public/render.js` | `gl/` (WebGL-Renderer), `art.js` (Pixel-Avatare, Icons) |

Regel: eine Datei unter ~400 Zeilen, lesbar formatiert (nicht minifiziert). Eine Session ändert meist nur 1–3 Module.

## Tests (laufen vor jedem Deploy)

| Test | Prüft |
|---|---|
| Simulation | `node --test`: neues Spiel, 10 Spielminuten simulieren, Spielstand `saves/` laden und weiterrechnen |
| Balance | Zuzug, Hunger, Hausstufen bleiben im Rahmen von Episode 1 |
| Rauchtest | Playwright: Seite lädt, Solo startet, ein Gebäude bauen, keine Konsolenfehler |
| Leistung | Bilder/s mit großer Karte im gedrosselten Browser (Warnung, kein Abbruch) |

## Pipeline

```
Session ─► Branch ─► Workers Builds: Tests + Vorschau-Welt (eigener Worker je Branch)
                          │ grün
                          ▼
                 Merge nach main (nacheinander) ─► Tests ─► Deploy live
```

| Punkt | Umsetzung |
|---|---|
| Vorschau | ✅ umgesetzt: Workers-Builds-Auslöser „Vorschau je Branch“ am Platzhalter-Worker `ewig-koelle-vorschau` (alle Branches außer `main`) führt `npm run preview` aus. Wichtig: Workers Builds zwingt Deploys per `WRANGLER_CI_OVERRIDE_NAME` auf den verbundenen Worker; `preview.mjs` entfernt das und verweigert den Live-Namen → eigener Worker `ewig-koelle-<branch>` mit eigenen Durable Objects. Prüfen: `npm run link`, aufräumen: `npm run prune` |
| Kosten | Workers Builds (gratis, 3.000 Build-Minuten/Monat) statt GitHub Actions; Tests laufen im Build-Schritt, rot = kein Deploy (live und Vorschau) |
| Spielstände | Vorschau-Welten haben eigene Durable Objects, das echte Köln bleibt unberührt |

## Abschluss jeder Session: Link direkt zum Feature

Jede Session endet mit derselben kurzen Antwort, damit man bei mehreren Sessions schnell sieht, was wo zu testen ist.
Die Regel steht in `CLAUDE.md`, damit jede Session sie befolgt. Der Link steht nie in einem Codeblock, sondern als anklickbarer Markdown-Link mit voller URL.

```
🔗 Testen: https://ewig-koelle-<branch>.<konto>.workers.dev/?szene=rollen-uebersicht
✨ Neu: Rolle antippen öffnet die Übersicht mit Avatar, Aufgaben und Gebäuden.
🧪 Bitte prüfen:
   1. Oben auf den Köbes tippen → Übersicht öffnet sich
   2. „Rolle übernehmen“ → Menü zeigt Köbes-Knöpfe
⚠️ Bekannt: Avatare für Epoche 2 fehlen noch.
```

| Baustein | Umsetzung |
|---|---|
| Link | Vorschau-Worker des Branches, wird beim Push automatisch gebaut; die Session wartet auf den fertigen Deploy und prüft den Link selbst |
| Szene | `?szene=<name>` startet ein Solo-Köln aus einem vorbereiteten Spielstand und springt direkt zum Feature (öffnet das Menü, fliegt zum Gebäude, löst das Ereignis aus). Jede Feature-Session legt ihre Szene in `szenen/` an |
| Spielstände | Szenen nutzen echte Stände, z. B. `saves/CCAA-2026-12-16.json` (Ende Episode 1) |
| Bild | dazu ein Screenshot der Szene, damit man schon in der Session sieht, ob es passt |
| Beschreibung | 1 Satz „Neu“, 2–4 Prüfschritte, bekannte Lücken |

## Leistung (ruckelfrei)

| Maßnahme | Wirkung |
|---|---|
| WebGL-Renderer (umgesetzt, Stufe 1) | Boden in WebGL2 (`gl/ground.js`): ganze Karte = ein Viereck, Feldfarbe + Muster-Nummer als Datentextur, Muster-Atlas, Zonen/Hochwasser/Umkreise im Shader. Gebäude, Bäume, Figuren bleiben Canvas 2D darüber; Bäume und ferne Gebäude als vorgezeichnete Bildchen. Gemessen (CCAA, JS pro Sekunde): weit raus + drehen 962 → 297 ms, weit raus 552 → 266 ms, drehen 316 → 189 ms |
| Stufe 2 (bei Bedarf) | Gebäude/Figuren als Sprites ebenfalls in WebGL; Solo-Simulation im Web Worker |
| Nur Sichtbares | Kacheln und Gebäude außerhalb des Bildes werden nicht gezeichnet |
| Detailstufen | weit weg: einfache Sprites, keine Träger, keine Rauchwolken |
| Drehen | Drehung in 4 Schritten (90°) mit vorgerenderten Sprites; dazwischen weiche Animation |
| Simulation im Solo | in einem Web Worker, damit die Grafik nicht wartet |

## Netzwerk und Cloudflare-Gratisplan

| Maßnahme | Wirkung |
|---|---|
| Messung 16.12. (Spielabend) | DO-Laufzeit 2.698 von 13.000 GB-s (21 %) = Engpass; Anfragen 10 %. Laufzeit zählt die Wachzeit, nicht die Ticks → weniger Ticks/s spart nichts |
| Schlafen nach 10 Min. ohne Eingabe | Hibernation-WebSockets: kein Timer, keine Laufzeit. Antippen weckt, alle bekommen den vollen Stand |
| Ping beantwortet Cloudflare selbst (`p`→`q`) | weckt das Köln nicht, alle 5 s statt 2 s |
| Sofort-Bauen | Gebäude steht sofort auf dem eigenen Handy, der Server bestätigt (sonst nach 3 s wieder weg) |
| Vogel 2×/s, nur bei Bewegung, weich überblendet | ¼ der Vogel-Nachrichten |
| Speichern bei Änderung höchstens alle 5 s | weniger Schreibzugriffe |
| Messen | `tools/limits.mjs` nach jeder Episode |

## Claude-Limit sparen

| Gewohnheit | Warum |
|---|---|
| `CLAUDE.md` als Landkarte | Session findet das richtige Modul, ohne alles zu lesen |
| höchstens 2–3 Sessions gleichzeitig, je auf **anderen Modulen** | keine Konflikte, kein teures Zusammenführen |
| eine Session = ein Feature = ein Branch | kurzer Kontext, billiger |
| kleine Aufgaben (Texte, Farben, Balance) | mit einem kleineren Modell |
| Tests statt Screenshots durchklicken | Prüfen kostet kaum Tokens |

## Reihenfolge

1. Module + `CLAUDE.md` + Tests (Fundament, vorher keine parallelen Features)
2. Pipeline: Tests im Build, Vorschau-Worker je Branch
3. Netzwerk/Server sparsamer, Sofort-Anzeige
4. WebGL-Renderer
5. Danach die Inhalte aus `EPISODE-2.md` (UI, Karte, CCAA …), gern parallel

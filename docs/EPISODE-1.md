# Episode 1 – Ubier → CCAA (gespielt am 16.12.2026)

| Was | Wo |
|---|---|
| Code am Ende von Episode 1 | Commit `c5d9543` auf `main` (letzter Stand vor dem Umbau für Episode 2) |
| Endstand | `saves/episode-1-ende.json`, exportiert aus dem Live-Raum `CCAA` am 17.12.2026: 1.036 Einwohner, CCAA erreicht, 261 Gebäude, Spieler bobby, Quinn, Spieler 2–4 |
| Zwischenstand vom Spielabend | `saves/CCAA-2026-12-16.json` (816 Einwohner) |

## Wieder spielen

`npm run episode1` holt den alten Code nach `.episode-1/` und startet ihn lokal:

- http://localhost:8787/laden.html → Endstand allein weiterspielen
- http://localhost:8787/ → „Allein spielen“: Episode 1 von vorn (neues Ubier-Köln)
- Zu mehreren: in `.episode-1/` `npx wrangler dev`, dann „Neues Köln online gründen“ (geprüft: läuft)
- Wieder öffentlich (falls gewünscht): in `.episode-1/` `npx wrangler deploy -c wrangler.ewig.toml --name ewig-koelle-episode-1` (eigener Worker, eigene Welt)

`npm run test:episode1` prüft beides automatisch (Endstand lädt mit 1.036 Einwohnern, Neustart läuft ohne Fehler).
Ein Git-Tag `episode-1` auf `c5d9543` kann man auf GitHub unter Releases → „Create a new release“ setzen.

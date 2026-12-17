# Szenen

`?szene=<name>` lädt `<name>.js` aus diesem Ordner. Jede Feature-Session legt eine Szene an, die direkt zum Feature springt.

```js
export default {
 titel:'Theke des Köbes',          // steht oben im Bild
 stand:'CCAA-2026-12-16',          // Spielstand aus saves/ (ohne .json); weglassen = neues Köln
 rolle:'koebes',                   // bau | handel | feld | priester | koebes
 vogel:false,                      // true = Vogelflug an
 vorher(G){ G.evs.raidAt=G.time+3 },   // Zustand vor dem Start ändern (Ereignis auslösen, Waren setzen …)
 async los(a){ a.theke() }        // danach klicken: a.knopf('Text'), a.waehle('tavern'), a.menue('build'), a.focus(x,y), a.warte(ms), a.showRoles(), a.cmd({...}), a.C
};
```

Name: nur a–z, 0–9 und Bindestrich. Szenen speichern nichts. `npm run test:browser` startet jede Szene und prüft sie auf Fehler.

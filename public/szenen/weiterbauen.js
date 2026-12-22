/* Speicher gewählt: mehrmals auf die Karte tippen baut mehrere, ✓ Fertig führt zur Gebäude-Liste */
export default {titel:'Mehrere Gebäude nacheinander bauen',stand:'CCAA-2026-12-16',rolle:'bau',
 vorher(G){G.st.wood=400},
 async los(a){a.menue('build');await a.warte(200);await a.knopf('Speicher')}};

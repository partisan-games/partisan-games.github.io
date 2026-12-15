# North American B-25 Mitchell, rezerva

[Model](model.glb) je kopija vlasnikovog `b25.glb`, sačuvana 2026-11-26. Ima 17.489 trouglova.

Ima 36 meševa i materijala i devet slika. Elise su diskovi, pa ih za okretanje treba zameniti lopaticama. Pre ugradnje treba mu manje trouglova.

Geometrija je neizmenjena, a ugrađene slike su smanjene na najviše 512 px po strani [pripremom](../../../../scripts/shrink-glb-textures.py), pa model ima 0,9 MB.

Ugrađeni metapodaci navode autora [manilov.ap](https://sketchfab.com/manilov.ap), [izvornu stranicu](https://sketchfab.com/3d-models/b25-605ff21ad2c945989066529650f05c1c) i licencu CC BY 4.0.

Krilca, horizontalni stabilizator i oba kormila su čvorovi `aileron-left`, `aileron-right`, `elevator`, `rudder` i `rudder-2` ([skript](../../../../scripts/glb-control-surfaces.py)), pa ih igra otklanja strelicama; pošto je nos duž −x, skript dobija `forward`. Svaki deo je nanizan po presecima, pa su šarke kormila (linija preseka na x 6,8) i krilca (34 % tetive, od y 5 do spoljnog preseka) ivice mreže već, a kormilo visine seče samo strane uz trup: 13.575 → 13.753 trouglova (+1,3 %). Otklon je procena (kormila 25 u obe strane, kormilo visine 30 gore i 20 dole, krilca 30 gore i 20 dole; slika jedne tehničke naredbe tako navodi, ali se ne vidi za koji avion), a ne podatak iz izvora.

Dvadeset četiri jednobojna materijala (cevi, topovi, kupole, nepokretni delovi) [spojena](../../../../scripts/glb-merge-flat-materials.mjs) su u jedan, uz `--static`, sa bojama temena: sa 44 na 24 crtanja i sa 36 na 16 materijala, isti trouglovi (13.753), boje svakog trougla iste; slike, staklo (`Sphere02`, `TUREL`, `TUREL01`), diskovi elisa (`Cylinder04`, `Cylinder05`) i čvorovi krilaca i kormila ostaju. Fajl 172 KB (bio 200 KB).

Ima samo pixel art izgled (vlasnik); slike izvornog izgleda ostaju u modelu samo kao izvor rasporeda pixel art slika ([bomberLooks.js](../../../../core3d/actor/aircraft/bomberLooks.js)). Bez teksture svi delovi sa slikom imaju istu boju, maslinastozelenu boju krila iz pixel art slike (vlasnik) (`extras.bare`, iz `BARE_COLOURS` u [paint-vehicles.py](../../../../scripts/paint-vehicles.py)).
Materijali sa slikom i jednobojni delovi su mat (hrapavost .9, kao boja tenkova), a senke u uglovima su već upečene.

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 13.753 na 12.254 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.

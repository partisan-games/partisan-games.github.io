# Supermarine Spitfire

[Model](model.glb) je kopija vlasnikovog `aircraftspitfiremotion.glb`, sačuvana 2026-11-26. Ima 1.983 trouglova. Geometrija je neizmenjena, a ugrađene slike su smanjene na najviše 512 px po strani [pripremom](../../../../scripts/shrink-glb-textures.py), pa model ima 0,2 MB (dve iste slike su sada u fajlu po jednom).

Pustinjska kamuflaža odgovara Spitfireima Balkanskog vazduhoplovstva RAF-a, u kom je letela 352. (jugoslovenska) eskadrila. Elisa je odvojena (`Object001`) i ima animaciju okretanja, koju igra ne pušta. Ishodište čvora `Object001` bilo je 0,04 pored ose lopatica, pa se elisa klatila; pomereno je na osu nađenu po poklapanju lopatica posle trećine obrtaja, a dete čvora suprotno, bez promene geometrije ([pravilo](../../../../docs/OBRADA-3D.md#delovi-koje-igra-okreće)). Ključevi ugrađene animacije ostali su stari. Od sedam preuzetih Spitfirea ovaj je najlakši i najbolje odgovara; dva se nisu ni učitala.

Ugrađeni metapodaci navode autora [Kapi777](https://sketchfab.com/Kapi777) i [izvornu stranicu](https://sketchfab.com/3d-models/aircraftspitfiremotion-846b96b7a2084c5789145ad18ad0f8b6). U [katalogu](../../../../pages/catalog.html#3d/letelice/spitfire) leti kao lovac, sa istim stanjima kao Bf 109; nijedna igra ga ne koristi.

Elise su uz vlasnikovo odobrenje [decimirane](../../../../scripts/glb-decimate.py) same (`--only`, `--keep 0 --shading 3 --tolerance .01`, slika najviše .03), sa 226 na 150 trouglova; model sada ima 1.907.

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 1.907 na 1.822 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.

# Oklopni tender BR 57

[model.glb](model.glb) je tender [oklopne lokomotive BR 57](../br57-armored/README.md), iz istog izvora: `Tender_body` i `Tender_chassis` (sa `#steel`) spojeni [skriptom](../../../../../scripts/stl-to-glb.py) sa `15000`, pa sabijeni Dracom. Obojen je istom trobojnom šemom kao lokomotiva, *Dunkelgelb* sa trakama *Olivgrün* i *Rotbraun* iz [skripta](../../../../../scripts/glb-camouflage.py), a postolje i točkovi su čelik iz [paint-vehicles.py](../../../../../scripts/paint-vehicles.py) (`GLB_COLOURS`); senke u uglovima su upečene pre šare. Krsta nema, kao na crtežu. Izrada sa 11.000 trouglova bledi zakivke na prednjoj strani, a decimacija gotovog modela ih čuva.

Ima 9.798 trouglova (od 78.548), materijala 2, sa slikom šare: gotov model je decimiran [skriptom](../../../../../scripts/glb-decimate.py), sa `9800 --keep 150 --texels 1 --shading 3 --tolerance .02`, bez razlike na snimcima. Fajl je 143 KB. U [Train](../../../../../core3d/actor/derived/Train.js) je u razmeri 0,072 i ulazi 0,92 m pod kabinu, koliko i u sklopu. U katalogu: Vozovi.

Bez slike (dugme „Tekstura” u katalogu) je u boji *Dunkelgrau*, kao siva varijanta (vlasnik, 2026-12-08).

Skrivene strane i naličja [model.glb](model.glb) skinuti su [glb-without-backfaces.py](../../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../../scripts/glb-without-hidden.py), sa 9.798 na 9.319 trouglova; delovi koji se pomeraju ostali su celi, a snimci iz osam uglova su isti.

## Priprema materijala vozila

Jedna PNG slika pretvorena je u bezgubitni WebP sa potpuno istim RGBA pikselima. GLB ima 150.124 umesto 151.484 bajta. Komprimovana geometrija je bajtovski ista, a tender pregledan uz lokomotivu u katalogu. [Ulazi, ponovljivi postupak i merenja](../../../../images/sources/vehicles/material-review/README.md).

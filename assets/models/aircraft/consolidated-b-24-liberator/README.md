# Consolidated B-24 Liberator

[Model](model.glb) je vlasnikov `b-24_liberator.glb` (26. 11. 2026), bombarder Ratweek-a i kataloga. Ima 8.917 trouglova i 0,53 MB: 13 meševa i deset materijala bez slika, a pixel art mu daje [izgled](../../../../core3d/actor/aircraft/liberatorLooks.js) iz tri nacrtana pogleda.

Prost model ne treba više od 9.000 trouglova (vlasnik), pa je sa 25.971 [decimiran](../../../../scripts/glb-decimate.py) uz labave granice (`--texels 1 --shading 3 --tolerance .01`), jer nema slika koje bi klizile; snimci u katalogu pre i posle su isti. Uklonjene su UV koordinate, koje bez slika ništa ne čita, a ista temena su spojena ([zavarivanje](../../../../scripts/glb-weld.py)).

Četiri elise su [pripremom](../../../../scripts/split-b24-propellers.py) izdvojene u čvorove `Propeller1` do `Propeller4`, svaka oko svoje osovine, da se okreću u letu. Jedna od njih je [izdvojena](../../../../scripts/extract-b24-propeller.py) u [propeller.glb](propeller.glb), prečnika jednog metra, za B-25 i B-17, koji su leteli sa istom trokrakom elisom Hamilton Standard. Posle izdvajanja je uz vlasnikovo odobrenje [decimirana](../../../../scripts/glb-decimate.py) sa 1.140 na 147 trouglova (`--keep 0 --texels 1 --shading 3 --tolerance .01`), jer B-17 nosi četiri. [Pregled](preview.png) prikazuje model.

Elise su uz vlasnikovo odobrenje [decimirane](../../../../scripts/glb-decimate.py) same (`--only`, `--keep 0 --shading 3 --tolerance .01`, slika najviše .03), sa 1.266 na 592 trouglova; model sada ima 8.243.

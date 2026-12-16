# Panzer I lowpoly

[model.glb](model.glb) je vlasnikov `panzer_i.glb` (7. 12. 2026), Panzer I iz SketchUp-a: linije preko ivica su [skinute](../../../../scripts/glb-without-lines.py), istovetni materijali spojeni, a nevidljiva naličja [obrisana](../../../../scripts/glb-without-backfaces.py) (2.586 na 2.538 trouglova). Leži duž x, mitraljezi ka −x. U igri je meren po srednjoj razmeri dužine i širine pravog Ausf. A, 4,02 × 2,06 m, pa je visok 1,64 m. Svetlosivi trup i beli materijal u sredini obojeni su u *Dunkelgrau*, kakav je NDH dobila 1942, a beli donji deo uz bokove, trap, u čelik ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)), pre spajanja materijala.

Ima 2.538 trouglova (Panzer I 9.498), materijala 5, slike 3; fajl oko 60 KiB sa pixel artom. U katalogu je stavka „Panzer I lowpoly” iz [bazena](../../../../data/ww2Vehicles.json), a nije u nivoima. [Izvorna stranica](https://sketchfab.com/3d-models/panzer-i-9653826a196d4448a00d25c33a7f43a2). [Decimacija](../../../../docs/OBRADA-3D.md#smanjenje-trouglova) ne prolazi (`--keep 0 --texels 1 --shading 10 --tolerance .01`): već na 2.387 slika na trupu dobija pruge, a na 2.302 se ispred kupole razvuče, vidljivo samo odozgo.

Gusenice ostaju originalne, bez [trake](../../../../docs/OBRADA-3D.md#delovi-koje-igra-okreće), jer traka ne prati ovu gusenicu (vlasnik: ne mora).

## Pixel art

Podrazumevani „Pixel art” nosi nov crtež ugrađenog generatora: [atlas, UV vodič, prompt i ponovljiva priprema](../../../images/sources/vehicles/panzer-i-pixel/README.md). Glavna mapa ima 256 × 256 piksela i 32 boje, bez ditheringa; dva poklopca zadržavaju postojeći raspored na 32 × 32 i dele paletu sa oklopom. Gusenice su nov crtež sa jasnim spojevima karika i mirnijim čeličnim površinama, unutar potvrđene UV maske prema „Osnovnoj”. Izvorne površine služe za raspored, a ne kao zrnasta završna slika; oklop i poklopci ostaju isti.

Pixel art je podrazumevan. [Izvorni podaci za ponovljivu pripremu](../../../images/sources/vehicles/panzer-i-pixel/geometry-source.glb) čuvaju se uz art. Geometrija, UV, čvorovi, ose i svi geometrijski baferi ostaju isti. Zbog traženog očuvanja 2.538 trouglova nasleđeni krstovi ostaju u atlasu, bez novih nalepnica; nisu dokaz oznaka konkretnog primerka NDH. Novi crtež ne uvodi materijale, pozive crtanja ili veću mapu od prvobitne; fajl ima oko 62 KB umesto 77 KB.

Skrivene strane i naličja [model.glb](model.glb) skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 2.538 na 1.783 trouglova; delovi koji se pomeraju ostali su celi, a snimci iz osam uglova su isti.

Kamuflaža je dodatni izgled na istoj mreži i UV mapi: [bazen](../../../../data/ww2Vehicles.json) daje trupu smeđu boju i slike [camo.webp](camo.webp), [camo-1.webp](camo-1.webp) i [camo-2.webp](camo-2.webp). Žutooker, maslinasta i crvenosmeđa prate likovni uzor StuG III G. Gusenice imaju posebno nacrtana gazišta, spojeve karika i glavčine. [Crtež i priprema](../../../images/sources/vehicles/panzer-i-camo/README.md).

Krov i bočne ploče oko ležišta kupole pripadaju trupu u oba izgleda. [Popravka kupole](../../../images/sources/vehicles/panzer-i-pixel/repair-turret.mjs) vratila je 84 trougla trupu, uključujući naličje tankog krova. Osa kupole je na visini ležišta, na koordinatama X 598,903 i Z −51,65. Sredina širine trupa je Z −40,776, pa bočni pomak iznosi 10,874 jedinice, oko 13,3% širine modela. Istorijski je kupola pomerena udesno radi vozačevog otvora. [Izvor](https://www.historyofwar.org/articles/weapons_panzer_I_ausf_A.html). Precizna istorijska mera pomaka nije utvrđena.

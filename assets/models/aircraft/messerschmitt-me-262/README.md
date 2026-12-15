# Messerschmitt Me 262

[model.glb](model.glb) je vlasnikov `german_messerschmitt_me_262_schwalbe.glb` (7. 12. 2026), nemački mlazni lovac. Nad Jugoslavijom nije potvrđen ([avioni](../../../../pages/avioni.html#avioni)). SketchUp linije preko ivica su uklonjene; naličja i 22 materijala su ostali, a model stoji daleko od ishodišta. Nos je −x.

Ima 4.956 trouglova, materijala 22, slika 3; fajl oko 68 KiB. U [bazenu](../../../../data/ww2Aircraft.json) je bez oružja; istorijski status je [moguće prisustvo u Jugoslaviji](../../../../docs/references/ww2-yu/me-262/README.md#prisustvo-u-jugoslaviji), uz potrebnu nezavisnu potvrdu. Autor [mudroljub](https://sketchfab.com/mudroljub), [izvorna stranica](https://sketchfab.com/3d-models/german-messerschmitt-me-262-schwalbe-5a81d78cef22459ab655827c4f128baf).

## Nova tekstura

Pregled materijala ispravio je i pet preostalih ravnih nijansi SketchUp izvoza (`Burnt_Umber_1`, `Color_007`, `Color_003`, `Color_002`, `LightGray`): autorove sRGB vrednosti sada su linearne. Alfa, hrapavost, prihvaćeni glavni crtež, donja mapa i plava kabina ostaju isti. Ispravka je i u izvornoj pripremi nove teksture da je ponavljanje ne bi poništilo. [Izvornik, merenja i isti kadar pre/posle](../../../images/sources/aircraft/material-review/README.md) čuvaju geometriju i sve piksele; pregledan je bočni kadar, ne cela donja strana.

Podrazumevani izgled ima [novi crtež generatora na čistom UV vodiču](../../../images/sources/aircraft/me-262-pixel-art/README.md): krupniju uglastu zelenu i smeđemaslinastu kamuflažu, mirnu svetloplavu donju boju, plavo staklo i zelene okvire. [Reference](../../../../docs/references/ww2-yu/me-262/README.md) razdvajaju šemu RLM 81/82/76 od identiteta konkretne jedinice. Izvor nije imao oznake, pa nisu dodate. Stara generička slika više se ne ponavlja preko celog aviona; registrovana je nova mapa kroz standardni transform teksture, uz potpuno iste UV atribute i geometriju.

[Izvornik bez linija](art-source/model.glb) čuva stare slike i materijale; njegove mape dostupne su kao **Osnovna**. Nova tekstura ugrađena je na [noviju olakšanu osnovu](art-source/geometry.glb), uz očuvanih 4.956 trouglova i deset površinskih primitiva, bez vraćanja linija ili skrivenih površina. Provereni su 2D art i podaci teksture, bez pregledača ili renderovanja novog arta.

Donja oplata ima zaseban nov crtež panela, servisnih poklopaca i blagih tragova uz mlaznice, sa istom osnovnom svetloplavom bojom. [Priprema](../../../images/sources/aircraft/me-262-pixel-art/README.md#nacrtana-donja-oplata) dodaje samo nedostajući UV atribut postojećoj donjoj površini; prihvaćena gornja slika i njen materijal proveravaju se hashom i ostaju isti. Novi art donje strane nije pregledan u katalogu ili renderom.

## Bele crte preko ivica

Izvor je imao 12 linijskih primitiva (`mode: 1`, materijali `edge_color…`), ukupno 5.923 segmenta. Uklonjeni su postojećim [glb-without-lines.py](../../../../scripts/glb-without-lines.py), prema [poznatom slučaju SketchUp linija](../../../../docs/OBRADA-3D.md#mreža-linija-i-dvostruke-površine-sketchup). Sačuvani su svih 10 površinskih primitiva i 10.332 trougla; svi binarni podaci geometrije, UV-a i ugrađenih slika potpuno su isti, kao i materijali i transformacije čvorova. Praznim linijskim čvorovima uklonjena je samo veza ka mreži.

Netaknut izvor je [with-lines.glb](art-source/with-lines.glb); ponovljiva priprema je [prepare-lines.py](art-source/prepare-lines.py), a hashovi i mere su u [line-cleanup.json](art-source/line-cleanup.json). Ovo je ciljano uklanjanje linija, bez druge optimizacije ili precrtavanja. Provereni su podaci modela; pregledač, snimci i render modela nisu pokretani, pa nestanak crta nije vizuelno potvrđen u katalogu.

## Manje trouglova

Od 10.332 trougla 2.992 su bila naličja (SketchUp). [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) je skinuo 361, a [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py) još 5.015 skrivenih, do 4.956; Workbench snimci iz osam uglova, sa skrivenim naličjem, isti su do pojedinačnih piksela ivica. Skript je prvo brisao i dno mlaznica i otvore topova na nosu, koji se vide samo duž ose; sada zrake pušta i duž osa modela.

Decimacija [glb-decimate.py](../../../../scripts/glb-decimate.py): strogim granicama ne skida ništa (senčenje oblih delova); labavijim (`--texels 1 --shading 3 --tolerance .004`) 2.478, 3.717 i 4.336 trouglova daju tamnu prugu uz koren krila i mrlju na trupu kod repa, pa je granica 4.956, bez decimacije.

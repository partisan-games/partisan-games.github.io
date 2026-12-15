# Henschel Hs 129

[model.glb](model.glb) je vlasnikov `german_ww2_bomber_henschel.glb` (3. 12. 2026), sa slikama smanjenim na najviše 512 px i spojenim istovetnim materijalima. Nemački jurišnik, sa dugim topom ispod nosa. Istorijski sporan: izvori ga navode u Tunisu i na Istočnom frontu, a ne na jugoslovenskom ratištu. Lopatice i kape elisa su bile u dva zajednička dela, pa su odvojene i spojene u `Propeller_1` i `Propeller_2`:

```
python -B scripts/glb-pieces-apart.py assets/models/aircraft/henschel-hs-129/model.glb Blades -300,0,-7000:1100,6000,-1600 -300,0,2000:1100,6000,7400
python -B scripts/glb-pieces-apart.py assets/models/aircraft/henschel-hs-129/model.glb Spinner -100,2250,-4400:1300,3450,-3250 -100,2250,4400:1300,3450,5550
python -B scripts/glb-group-nodes.py assets/models/aircraft/henschel-hs-129/model.glb Propeller_1 Blades_1 Spinner_1
python -B scripts/glb-group-nodes.py assets/models/aircraft/henschel-hs-129/model.glb Propeller_2 Blades_2 Spinner_2
```

Materijal `heengine`, oko pola modela (motori i delovi trupa), imao je za boju fotografiju neba za odsjaj, pa je avion bio bled: sada ima tamni ton svoje kamuflaže, izmeren na slici trupa (sRGB 89, 94, 90), a filter je izgubio slučajno svetljenje (`emissiveTexture`).

Dužina u igri je 10,9 m, a ne 9,75, jer top viri ispred nosa.

## Ispravka bledih materijala

Priprema [prepare-materials.py](art-source/prepare-materials.py) uklanja fotografiju neba i vode iz osnovne boje stakla i crvenog svetla: staklo dobija plavi ton, svetlo crveni, uz potpuno istu providnost i jednostranost/dvostranost. Oplata i motori imaju mat hrapavost 0,92 umesto 0,6. Izvorne sRGB vrednosti guma i unutrašnjih delova pravilno su pretvorene u linearni `baseColorFactor`; `heengine`, koji je već bio ispravljen, zadržava svoju boju. Preostali skoro beli `heexhaus` dobija tamni, blago topao ton oksidisanog čelika, sRGB `(82,78,70)`, hrapavost 0,85 i metalnost 0,25. Ovo je tehnička korekcija materijala, bez promene kamuflaže ili precrtavanja.

Vrednosti pre/posle i hashovi su u [materials.json](art-source/materials.json). Svi bajtovi ugrađenih slika, geometrije i UV podataka ostaju isti, kao i čvorovi, elise, animacije i alfa. U ovoj osnovi ima 9.071 trougao; korekcija ne menja broj trouglova, materijala ili poziva za iscrtavanje. Fotografija ostaje sačuvana u fajlu, ali nije vezana za staklo i svetlo. Prikaz posle izmene nije proveravan u pregledaču ili renderom modela.

Cev i kućište topa ispod nosa (`Object_7`, `Object_8`) delili su svetlu sliku `hecadirt` sa donjom oplatom. Sada imaju zaseban `Hs129_Gunmetal`, sRGB `(63,67,65)`, hrapavost 0,8 i metalnost 0,3. Menjaju se samo dodele materijala tih postojećih delova; deljeni crtež i donja oplata ostaju isti. Ovaj korak dodaje jedan materijal, uz isti broj trouglova i površinskih primitiva.

Po izričitom zahtevu da ništa ne ostane belo, preostale svetle podloge dobijaju obojene faktore materijala: filter/rashladna rebra i preostali svetli mehanički delovi tamni metal, a gornje slike prigušen zelenkast ton. To obuhvata i svetle detalje i oznake u tim slikama; ova likovna odluka nije tvrdnja o istorijskoj boji oznaka. `extras.bare` daje boju i pri isključenim slikama u katalogu. Izvorni pikseli slika ostaju netaknuti; faktori ih množe pri prikazu. Vlasnik je odobrio kratak pregled Hs 129 i dva snimka: `test-results/probe/hs129-colours-front.png` i `hs129-colours-side.png`; proba je završena bez grešaka učitavanja. Na njima su noge stajnog trapa još delovale presvetlo, pa je njihov deljeni `hecadirt` dodatno potamnjen faktorom sRGB `(105,120,122)`. Poslednje potamnjivanje provereno je numerički, bez dodatnih snimaka preko odobrena dva.

Ima 12564 trouglova, materijala 12, slika 6; fajl 0,85 MB. U katalogu je zasebna stavka „Hs 129” iz [bazena](../../../../data/ww2Aircraft.json), a nije u nivoima. Autor [mudroljub](https://sketchfab.com/mudroljub), [izvorna stranica](https://sketchfab.com/3d-models/german-ww2-bomber-henschel-2ab32e5ad85d4bcdb32ee6e3ad793d9f).

Elise su uz vlasnikovo odobrenje [decimirane](../../../../scripts/glb-decimate.py) same (`--only`, `--keep 0 --shading 3 --tolerance .01`, slika najviše .03), sa 2.372 na 432 trouglova; model sada ima 10.091.

Model je stajao kao na zemlji, osovinom elise 12,3° naviše, pa je u letu spuštao rep; ispravljen je tako da osovina bude vodoravna ([postupak](../../../../docs/OBRADA-3D.md#suvišni-delovi-i-pogrešan-položaj)), a visina u bazenu (`size`) i mesta oružja preračunati su da raspon i oružje ostanu isti:

```
node scripts/glb-level-propeller.mjs assets/models/aircraft/henschel-hs-129/model.glb
node scripts/glb-draco.mjs assets/models/aircraft/henschel-hs-129/model.glb
```

Kape elisa su posle decimacije bile kvrgave i van ose, pa su se pri okretanju klatile. Zamenjene su pravilno oblim kapama istog profila (208 trouglova), a čvorovi elisa postavljeni na njihovu osu; fajl ima 227 KB:

```
blender -b --factory-startup -P scripts/glb-spinner-round.py -- assets/models/aircraft/henschel-hs-129/model.glb x Spinner_1 Spinner_2
node scripts/glb-draco.mjs assets/models/aircraft/henschel-hs-129/model.glb
```

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 10.315 na 9.071 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.

# Douglas C-47 Skytrain

[model.glb](model.glb) je vlasnikov `c47.glb` (6. 12. 2026), transportni avion kojim su saveznici 1944. iz Bosne izvlačili ranjenike i spuštali pomoć partizanima. Iz fajla je izbačeno pet delova koji su stajali dvaput na istom mestu, delovi su spojeni u trup i dve elise (`Propeller_1`, `Propeller_2`: po tri kraka i kapa glavčine, svaka sa središtem na osovini), a avion, nagnut 5,6° na krilo, ispravljen i spušten na tlo. Jednobojne boje temena prešle su u materijale ([skript](../../../../scripts/glb-constant-colours.py)), isti materijali su spojeni, a [decimacija](../../../../scripts/glb-decimate.py) uz `--texels .01 --shading 1 --tolerance .005` smanjila ga je sa 18.740 na 13.922 trougla (snimci u katalogu pre i posle isti; jače smanjenje kvari motore). Slike su najviše 512 px u WebP-u, geometrija sabijena Dracom. Fajl ga drži okrenutog 129° od nosa, pa ga `angle` ispravlja.

U katalogu je stavka „C-47 Skytrain” iz [bazena](../../../../data/ww2Aircraft.json); naoružanja i bombi nije imao. Nije u nivoima.

Elise su uz vlasnikovo odobrenje [decimirane](../../../../scripts/glb-decimate.py) same (`--only`, `--keep 0 --shading 3 --tolerance .01`, slika najviše .03), sa 2.006 na 1.658 trouglova; model sada ima 14.128.

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 14.128 na 12.550 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.

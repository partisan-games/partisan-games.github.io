# Douglas C-47 Skytrain

[model.glb](model.glb) je vlasnikov `c47.glb` (6. 12. 2026), transportni avion kojim su saveznici 1944. iz Bosne izvlačili ranjenike i spuštali pomoć partizanima. Iz fajla je izbačeno pet delova koji su stajali dvaput na istom mestu, delovi su spojeni u trup i dve elise (`Propeller_1`, `Propeller_2`: po tri kraka i kapa glavčine, svaka sa središtem na osovini), a avion, nagnut 5,6° na krilo, ispravljen i spušten na tlo. Jednobojne boje temena prešle su u materijale ([skript](../../../../scripts/glb-constant-colours.py)), isti materijali su spojeni, a [decimacija](../../../../scripts/glb-decimate.py) uz `--texels .01 --shading 1 --tolerance .005` smanjila ga je sa 18.740 na 13.922 trougla (snimci u katalogu pre i posle isti; jače smanjenje kvari motore). Slike su najviše 512 px u WebP-u, geometrija sabijena Dracom. Fajl ga drži okrenutog 129° od nosa, pa ga `angle` ispravlja.

U katalogu je stavka „C-47 Skytrain” iz [bazena](../../../../data/ww2Aircraft.json); naoružanja i bombi nije imao. Nije u nivoima.

Elise su uz vlasnikovo odobrenje [decimirane](../../../../scripts/glb-decimate.py) same (`--only`, `--keep 0 --shading 3 --tolerance .01`, slika najviše .03), sa 2.006 na 1.658 trouglova; model sada ima 14.128.

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 14.128 na 12.550 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.

## Spajanje jednakih materijala

Optimizacija zadržava tri čvora, trup i dve zasebne elise. Materijali su spojeni samo kad su sve osobine osim imena jednake, uključujući teksture i extras. Broj definicija pada sa 46 na 18, a broj primitiva sa 51 na 20. Model ima istih 12.550 trouglova. Fajl je smanjen sa 258.872 na 223.696 bajtova. U istom kataloškom kadru renderer beleži 56 poziva pre i 23 posle optimizacije.

Ponovno standardno Draco kodiranje čuva normale i bajtove slika tačno. Najveće odstupanje položaja je 0,0844 mm pri prikazanoj razmeri, a UV-a 0,0000121. Razmera size u bazenu korigovana je sa 6,561 na 7,518405811545706, jer spajanje primitiva menja konzervativni okvir iz kog loader računa visinu. Stvarna razmera temena u three.js ostaje ista. Pregledana su tri ista ugla, uključujući krupan bok i pogled odozgo.

[Ulaz za poređenje](art-source/materials-merge-before.glb), [merenja i hashovi](../../../images/sources/aircraft/material-review/c47-merge.json) i [ponovljiva priprema](../../../images/sources/aircraft/material-review/merge-c47.mjs) čuvaju postupak. Iz korena projekta pokrenuti node assets/images/sources/aircraft/material-review/merge-c47.mjs sa novom izlaznom putanjom kao argumentom.

# Panzer IV H

[model.glb](model.glb) je „Panzerkampfwagen IV” autora Applepie68905 ([Sketchfab](https://sketchfab.com/3d-models/panzerkampfwagen-iv-557c544dfe9f4f459c00c6a889792ee5), CC-BY-4.0): Panzer IV sa dugim topom 7,5 cm L/48 i oklopnim pločama oko kupole, verzija H ili J (poznaje se kao H, najbrojnija), u kamuflaži. Isti model sa istim slikama objavio je i Toshueyi ([Sketchfab](https://sketchfab.com/3d-models/panzer-iv-medium-tank-toshueyi-14c74d148326448c8edb5fee81be3894)), ali sa iskošenim matricama čvorova, pa je uvezena ova, poravnata kopija. Slike su smanjene na 512 px i u WebP-u.

Kupola i top su isečeni iz trupa po kutijama ([glb-turret.py](../../../../scripts/glb-turret.py)): kupola je sve iznad z 7,4, top ispred y 148,5, sa granicama dizanja −8° do +20°. Gusenice su prvobitno zamenjene trakama izvedenim iz obrisa stare gusenice. Taj obris je ostavljao razmak ispod nosećih točkova i sekao krajeve točkova. [Glb-panzer-iv-h-tracks.py](../../../../scripts/glb-panzer-iv-h-tracks.py) izvodi obris iz geometrije pogonskih točkova, lenjivaca, nosećih točkova i potpornih valjaka. Obe trake imaju 99 karika i zadržavaju prvobitnu širinu.

Skrivene strane su uklonjene (10.514 → 10.468); decimacija `--texels 1 --shading 3` na 9.307 i 8.096 razvlači sliku dna trupa u ravnu boju, pa je model ostao ceo. Fajl posle dorade gusenica ima 133 KB.

[german-dunkelgrau.glb](german-dunkelgrau.glb) je Dunkelgrau varijacija ([skript](../../../../scripts/glb-dunkelgrau-variant.py)), sa dve boje kamuflaže svedene na istu svetlinu; bazen i katalog prikazuju nju, a [model.glb](model.glb) je izvor za skripte. Obe verzije dobijaju istu Draco geometriju traka, uz svoje postojeće materijale. Fajl ima 154 KB.

Meren je po srednjoj razmeri dužine sa topom (7,02 m) i širine (2,88 m) Ausf. G ([Wikipedia](https://en.wikipedia.org/wiki/Panzer_IV)), pa je visok 2,51 m. Napred je −z. Slika nema naslikanih oznaka; krstovi su [dodaci](../../../../data/markings.json) za `german-dunkelgrau.glb`, na ravnoj bočnoj ploči nadgrađa ispod kupole, širine 1,4 (oko 33 cm), a partizani nose crvene zvezde. U [bazenu vozila](../../../../data/ww2Vehicles.json) i katalogu: Tenkovi.

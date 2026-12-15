# SU-100

[model.glb](model.glb) je sovjetski lovac tenkova SU-100 sa topom D-10S od 100 mm, STL za štampu u razmeri 1:100 iz arhive `1-100_SU85-SU100.zip` (`1-100 SU-100-1.STL`, jedan deo; autor nije naveden). Na jugoslovenskom ratištu nije potvrđen; masovno ga je Crvena armija koristila u martu 1945. kod Balatona, u Mađarskoj, uz samu granicu ([Wikipedia](https://en.wikipedia.org/wiki/SU-100)).

[Skript](../../../../scripts/stl-to-glb.py) ga je sastavio ceo (99.511 trouglova) sa delovima `--part track=box:9.8,-1,-50:16,8.8,50 --part track=box:-16,-1,-50:-9.8,8.8,50` (gusenice sa svim točkovima, u čeliku) i `--part gun=box:-4.3,14.5,11:-.5,18.3,47` (cev, crna). Skrivene strane su skinule 1.942 trougla (97.569). [glb-decimate.py](../../../../scripts/glb-decimate.py) sa `--keep 150 --texels 1 --shading 3 --tolerance .02`, binarnom pretragom: 49.000, 36.750 i 33.700 izgledaju isto; na 32.150 se pojavljuje pruga na gusenici i prsten na krajevima rezervoara pozadi, na 30.600 prsten je jasan, a na 24.500 se kvari zupčanik pogonskog točka. Ostaje 33.700.

Ima 23.199 trouglova, materijala 3 (`paint`, `track`, `gun`) i oznake, bez slike; fajl 205 KB. Gusenice su sabijene posebno (`--materials track`), binarnom pretragom sa 17.017: 8.500 i 6.374 izgledaju isto, na 5.300 rubovi točkova dobijaju ivice, na 4.250 i gusenica; ostaje 6.374. Napred je +z (`ahead`). Dužina sa cevi i širina daju razmeru 1,033 i 1,0, a visina 0,886, pa je meren po srednjoj razmeri dužine i širine: visok je 2,58 m sa kupolicom (stvarno 2,25 m do krova, dužina 9,45 m, širina 3,00 m, [Wikipedia](https://en.wikipedia.org/wiki/SU-100)).

U katalogu je zasebna stavka „SU-100” iz bazena, a nije u nivoima.

## Priprema materijala vozila

Strogo jednake definicije materijala objedinjene su sa četiri na dve, uz identične komprimovane geometrijske tokove i čvorove. Katalog meri sedam umesto devet crtanja. Fajl je 168.236 umesto 168.628 bajtova. Provereni su izgled, vožnja i uništenje, kao i zasebni materijali i pomeranje obe gusenice. [Ulazi, ponovljivi postupak i merenja](../../../images/sources/vehicles/material-review/README.md).

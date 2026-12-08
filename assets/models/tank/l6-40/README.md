# L6/40

[model.glb](model.glb) je italijanski laki tenk L6/40 sa topom Breda 35 od 20 mm i antenom, STL za štampu iz jednog komada (arhiva `Fiat L6-40.rar`, autor nije naveden). Bio je kod Italijana, Nemaca, NDH i partizana na jugoslovenskom ratištu ([spisak tenkova](../../../../docs/TENKOVI.md#tenkovi-na-jugoslovenskom-ratištu)).

STL stoji sa visinom po z, pa je [skript](../../../../scripts/stl-to-glb.py) dobija sa `Z 0,0,90` (dužinom po x). Pre sklapanja je podeljen po trouglovima: u `track` idu gusenice sa točkovima (dalje od 32,5 od sredine, ispod 46,8, bez dugih trouglova blatobrana), u `gun` cev topa i mitraljeza ispred kupole; ostalo je trup. Skrivene strane su skinute ([skript](../../../../scripts/glb-without-hidden.py)): 82.764 → 70.744 trougla.

[glb-decimate.py](../../../../scripts/glb-decimate.py) sa `--keep 150 --texels 1 --shading 3 --tolerance .02`, binarnom pretragom: 52.900 i 48.425 izgledaju isto, a na 46.190, 43.950, 39.475 i 35.000 se na povratnim točkićima i glavčini pogonskog točka vide prstenovi, na 23.716 se cev šiljči i gusenica talasa. Ostaje 48.425.

Ima 32.777 trouglova (od 82.764), materijala 3 (`paint`, `track`, `gun`), bez slike; fajl 318 KB. Gusenice su sabijene posebno (`--materials track`), binarnom pretragom sa 31.296: 15.648 izgleda isto, na 7.824 se točkovi i gusenica lome, a na 11.736 i 13.692 točkovi postaju uglasti; ostaje 15.648. Napred je +x (`right`). Dužina i širina daju istu razmeru (3,78 m i 1,92 m, [Wikipedia](https://en.wikipedia.org/wiki/L6/40)), a visina oko 6 % veću, pa je razmera njihova srednja: sa antenom je visok 3,18 m.

U katalogu je zasebna stavka L6/40 iz bazena, a nije u nivoima.

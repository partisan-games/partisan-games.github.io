# Messerschmitt Bf 109

[model.glb](model.glb) je Bf 109 K-4 u Ratweeku, Franji Kluzu i oba prikaza lovca u katalogu. Ima 1.982 trouglova (1.832 pre sečenja krilaca, kormila i stabilizatora, +8,2 %), propeler 198, dve ugrađene slike (512 i 64 px), fajl 0,13 MB.

Vlasnik je preuzeo četiri modela (2026-11-28); izabran je „messerschmitt_bf-109_k4_low_poly” zbog najboljeg odnosa kvaliteta i trouglova: oštre teksture sa kamuflažom i oznakama, odvojen propeler i uvučen stajni trap, kao u letu. G-6 (3.022 trougla) nije imao lopatice propelera, a dva detaljnija (oko 7.100 i 7.900) su četiri puta teža za sličan izgled iz kamere. Autor i izvorna stranica nisu bili u metapodacima.

Priprema: raspon krila 9,92 m prema [projektnim merama](../../../../docs/ARHITEKTURA.md#mere-projekcija-i-pogodak), dužina iz proporcija modela 8,39 m; nos ka −Z u Three.js, sredina u ishodištu, propeler „Propeller” sa ishodištem na osovini, trup „Airframe”. Metalnost materijala je postavljena na 0, jer je bez okolnog odraza metalni model taman. K-4 je kasnija varijanta od G-6 iz [statistika](../../../../docs/STATISTIKE.md), čije vrednosti igra i dalje koristi.

Elise su uz vlasnikovo odobrenje [decimirane](../../../../scripts/glb-decimate.py) same (`--only`, `--keep 0 --shading 3 --tolerance .01`, slika najviše .03), sa 222 na 198 trouglova; model sada ima 1.832.

Sa poklopcima preko otvora reza krilaca i kormila model je imao 21 % trouglova više umesto 10 %, pa su poklopci isključeni (`LIDS` u [skriptu](../../../../scripts/glb-control-surfaces.py); vlasnik: 19 % je prevelika cena).

Skrivene strane i naličja skinuti su [glb-without-backfaces.py](../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../scripts/glb-without-hidden.py), sa 1.982 na 1.916 trouglova; elise i pokretni delovi ostali su celi, a snimci iz osam uglova su isti.

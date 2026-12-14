# Potez 630

[model.glb](model.glb) je francuski dvomotorni teški lovac Potez 630, koga je Kraljevina Jugoslavija imala dva u Aprilskom ratu ([Kraljevina](https://en.wikipedia.org/wiki/Royal_Yugoslav_Air_Force)). Izvor je STL za štampu u razmeri 1:200 iz paketa „Battle planes of WWII, Vol. 1” (80.904 trougla, jedan komad, bez stajnog trapa i lopatica elisa). [Smanjen je](../../../../scripts/stl-decimate.py) na 13.000 trouglova, prema snimcima izbliza: na 10.000 se lomi kabina, a na 6.000 i nos. [Skript](../../../../scripts/stl-to-glb.py) ga je napravio sa `13000 Z`; nos mu je ka +z.

Trokrake elise su prenete sa odbačenog STL-a He 111 iz istog uvoza: okrenute za pola kruga, umanjene na oko 2,8 m prečnika (pravi prečnik nije nađen, procena) i postavljene vrhom kape na vrh gondola motora, kao čvorovi `Propeller_1` i `Propeller_2`. Boja mu nije poznata, pa je ceo u zelenoj [Potez 25](../potez-25/README.md), približno ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)); oznaka Kraljevine u projektu nema. Senke u uglovima daje [glb-bake-occlusion.py](../../../../scripts/glb-bake-occlusion.py).

Delove mu je dao [glb-aircraft-parts.py](../../../../scripts/glb-aircraft-parts.py) (kabina u kutiji `-2.2,9.2,4:2.2,11.5,22`). Prava boja jugoslovenskih Poteza 630 nije nađena, pa je odozgo zelen kao Potez 25, odozdo francuski svetli plavosivi, sa crnim elisama i tamnim staklom, približno ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)).

Ima 13.102 trougla, bez slike; fajl 100 KB. U [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila, 16 m; naoružanje su dva topa HS.404 pod trupom ([Potez 630](https://en.wikipedia.org/wiki/Potez_630)). U katalogu je među avionima.

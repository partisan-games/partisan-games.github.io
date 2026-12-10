# L3

[model.glb](model.glb) je italijanska tanketa L3 sa dugim topom od 20 mm u kazamatu, preuzeta kao GLB sa Sketchfab-a (`l333.glb`), bez boje i slike, sa 11.000 trouglova. Prepisana je u STL, pa provučena kroz [skript](../../../../scripts/stl-to-glb.py) sa `7000 Y 180,0,90` (uspravna, dužinom po z) i delovima `--part track=box:.65,0,-2.4:9,.9,2.4 --part track=box:-9,0,-2.4:-.65,.9,2.4 --part gun=box:.372,.972,1:.44,1.022,2.4`. Trup je sivozelen, kao italijanski oklop na Balkanu 1941 (procena), gusenice i ceo hodni deo u čeliku, a top crn ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)); oznake nema. Posle boja su upečene senke u uglovima, pa je model sabijen Dracom.

Ima 7.186 trouglova, materijala 3, bez slike; fajl 64 KB. U [bazenu vozila](../../../../data/ww2Vehicles.json) je visok 1,28 m, sa granatom od 20 mm.

Gusenice ostaju originalne, bez [trake](../../../../docs/OBRADA-3D.md#delovi-koje-igra-okreće), jer traka ne prati ovu gusenicu (vlasnik: ne mora).

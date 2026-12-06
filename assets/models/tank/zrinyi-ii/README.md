# Zrínyi II

[model.glb](model.glb) je mađarski jurišni top 40/43.M Zrínyi II sa haubicom od 10,5 cm, STL za štampu u razmeri 1:100 (`1-100 zrinyi ii-2`, vlasnikov `WW2_0_zrinyi_ii.zip`, 6. 12. 2026). Mađarska vojska ga je vodila 1944–1945 ([Wikipedia](https://en.wikipedia.org/wiki/40M_Zr%C3%ADnyi)); da je bio na jugoslovenskom tlu je procena, preko mađarskih snaga u Bačkoj i Baranji.

[Skript](../../../../scripts/stl-to-glb.py) ga je napravio sa `25000` i delovima `--part track=box:8.8,0,-31:15,8.6,31 --part track=box:-15,0,-31:-8.8,8.6,31 --part gun=pick:-1,10.5,17:3.7,17,31:3.6`; skrivene strane su uklonjene (25.798 na 25.453), a [decimacija](../../../../scripts/glb-decimate.py) sa `--keep 150 --texels 1 --shading 3 --tolerance .02` ga je spustila na 7.997 trouglova (na 12.000 isto, na 6.000 se mrvi prednji deo).

Trup je u zelenoj osnovi mađarske maskirne boje, kao Toldi (procena), gusenice sa točkovima u čeliku, a cev u boji trupa ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)); oznake nema. Posle boja su upečene senke u uglovima, pa je model sabijen Dracom. U [bazenu vozila](../../../../core3d/actor/derived/ww2Vehicles.js) je visok 1,9 m; najveća granata bazena (75 mm) stoji umesto njegove.

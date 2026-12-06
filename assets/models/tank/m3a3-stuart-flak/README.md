# M3A3 Stuart sa flakom

[model.glb](model.glb) je partizanska prerada: M3A3 Stuart 1. tenkovske brigade kojem je umesto kupole postavljen zaplenjeni nemački četvorocevni top 2 cm Flakvierling 38 ([armedconflicts](https://www.armedconflicts.com/-t38846)). Izvor su delovi kita od 28 mm za štampu iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww2/tanks) (`Yugoslav tanks`, `M3a3_Flak_tank_*`, `M3a3_tracks_x_2_TP`). Paket topova i par gusenica sadrže po nekoliko delova, pa ih je [skript](../../../../scripts/stl-to-glb.py) dobio razdvojene.

Delovi se slažu ovako:

- Trup ostaje na mestu.
- Zadnja ploča leži u udubljenju na kraju trupa (`@0,0,8.5`).
- Postolje ulazi u rupu za kupolu (`@2.45,26.1,15.5`).
- Platforma sa štitovima stoji iznad postolja (`@-1,-2.2,22.7`).
- Donji par cevi, štampan u dve polovine, leži na platformi (`@18.7,-3.5,25`).
- Gornji par cevi stoji 11,7 iznad donjeg, kao razmak cevi u paru, da četiri cevi čine kvadrat (`@-19.1,-5.3,36.7`).
- Gusenice su uspravljene uz donji deo trupa, sa tlom 6,7 ispod dna trupa, kao razmak od tla na pravom tenku (`@13.25,0,20.4,0,90,0#track` i `@-13.25,0,20.4,0,-90,0#track`).

Napred je strana sa pogonskim točkom gusenice. Tamo gledaju i cevi. Model je napravljen sa `14000 Z`, jer pri pretvaranju iz STL-a na 9.000 trouglova palubu prekrivaju iskrzani trouglovi; tek decimacija gotovog GLB-a, koja čuva oblik i senčenje, spušta ga ispod 10.000.

Boja je *Olive Drab*, kao kod [Stuarta sa Pak 40](../m3a3-stuart-pak40/README.md), a gusenice su čelične. Crvene zvezde stoje na bokovima trupa. Boju, zvezde i raspored delova odobrio je vlasnik. Boje su iz [paint-vehicles.py](../../../../scripts/paint-vehicles.py), zvezde iz [glb-decals.py](../../../../scripts/glb-decals.py), a zatim dolaze senke u uglovima i Draco.

Model ima 9.916 trouglova (od 35.771) i nema sliku: posle senki bez skrivenih strana (14.143 na 13.132), pa decimiran [skriptom](../../../../scripts/glb-decimate.py) do granice vozila od 10.000 (vlasnik), sa `9000 --keep 150 --texels 1 --shading 3 --tolerance .02`, bez razlike na snimcima; na 6.400 i 8.000 cevi gube skrivače plamena, a trup zakivke. Fajl ima 125 KB. U [bazenu vozila](../../../../core3d/actor/derived/ww2Vehicles.js) dobija pravu dužinu, 4,53 m, pa je visok 3,07 m. Puca granatom od 20 mm iz donje leve cevi. U katalogu je među tenkovima.

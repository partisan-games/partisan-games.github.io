# Toldi

[model.glb](model.glb) je mađarski laki tenak Toldi I sa topom od 20 mm, STL za štampu u razmeri 1:100 iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww2/tanks/Hungarian%20tanks/Toldi%20I) (`toldi-I-hull`, `toldi-I-turret`). Mađarske brigade su ga vodile u Aprilskom ratu 1941, pri zauzimanju Bačke i Baranje ([izvori](../../../../docs/references/3d-assets-history.md)).

Kupola je odštampana zasebno, pa je [skript](../../../../scripts/stl-to-glb.py) dobija sa `turret.stl@3.59,10.85,11.35`: čep u rupi krova, top napred. Trup je pre sklapanja podeljen na gusenicu sa pogonskim i zateznim točkom (`hullT`) i ostatak (`hullP`): u gusenicu idu trouglovi spolja od 7,3 od sredine, ispod gornjeg kraka (njegova donja strana raste od 7,6 kod zateznog do 10,9 kod pogonskog točka, plus 0,6, najviše 11,3), oko pogonskog točka samo do 4,5 od osovine, bez glavčina nosećih točkova i bez vešanja između krakova. Tako su blatobrani u boji trupa. Napravljen je sa `hullP.stl;hullT.stl#track;turret.stl@3.59,10.85,11.35 20000` i [delovima](#delovi), pa smanjen [skriptom](../../../../scripts/glb-decimate.py) sa `15000 --keep 150 --texels 1 --shading 3 --tolerance .02`; na 10.000 se mrve točkovi, kupola i prednji blatobran.

Trup je u zelenoj osnovi mađarske maskirne boje iz 1941, bez smeđih i oker mrlja (procena), gusenice sa pogonskim i zateznim točkom u čeliku, gume nosećih točkova u gumi, a top od 20 mm i mitraljez, izabrani sa `pick` jer cev ide duž z, crni ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)). Oznake nema. Posle boja su upečene senke u uglovima, pa je model sabijen Dracom.

Ima 15.753 trougla (od 70.850), materijala 4, bez slike; fajl 174 KB. U [bazenu vozila](../../../../core3d/actor/derived/ww2Vehicles.js) dobija pravu dužinu trupa, 4,75 m, sa granatom od 20 mm.

## Delovi

```
--part tyre=ring:11.9,3.75,2.35,3.15,7.4 --part tyre=ring:4.55,3.75,2.35,3.15,7.4 --part tyre=ring:-2.8,3.75,2.35,3.15,7.4 --part tyre=ring:-10.1,3.75,2.35,3.15,7.4 --part gun=pick:-1.1,16.3,12.28:3.35,18.7,22.2:11
```

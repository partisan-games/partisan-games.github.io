# Sd.Kfz. 250

[model.glb](model.glb) je STL za štampu u razmeri 1:100 iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww2/armored%20cars/German%20armored%20cars/Sdkfz-250) (`1-100-Sdkfz-250-B1-1`). Napravljen je [skriptom](../../../../../scripts/stl-to-glb.py) sa `7500 Z 90,0,0`, jer STL leži na boku, i [delovima](#delovi), pa smanjen [skriptom](../../../../../scripts/glb-decimate.py) sa `8000 --keep 150 --texels 1 --shading 3 --tolerance .02`. Trup je u boji *Dunkelgrau*, boji nemačkih vozila u Jugoslaviji (vlasnik), gusenice cele u čeliku, sa zubima, pogonskim i zateznim točkom, gume prednjih i nosećih točkova u gumi, a mitraljez crn; boje su iz [paint-vehicles.py](../../../../../scripts/paint-vehicles.py) (`GLB_COLOURS`), a krstovi na sredini bokova odeljenja za posadu iz [glb-decals.py](../../../../../scripts/glb-decals.py); posle njih su upečene senke u uglovima, pa je model sabijen Dracom. Na 6700 trouglova blede linije poklopaca na motoru.

Ima 9.781 trougao (od 27.500, sa krstovima): delovi su isečeni iz smanjenog modela po svojim oblicima, pa im je ivica čista linija. Materijala 4, bez slike; fajl 121 KB. U katalogu je zasebna stavka „Sd.Kfz. 250” iz [bazena](../../../../../data/ww2Vehicles.json), a nije u nivoima.

## Delovi

```
--part track=box:7,0,-19:99,2.05,8.5 --part track=box:-99,0,-19:-7,2.05,8.5 --part track=box:7,6.05,-19:99,8.5,8.5 --part track=box:-99,6.05,-19:-7,8.5,8.5 --part track=ring:5.3,4.7,0,3.4,6 --part track=ring:-15.8,4.7,0,3.5,6 --part tyre=ring:17.6,4.4,3.0,4.5,6 --part tyre=ring:-8,3.5,1.5,2.05,6.6 --part tyre=ring:-1.5,3.5,1.5,2.05,6.6 --part tyre=ring:-11.25,3.5,1.5,2.05,6.6 --part tyre=ring:-4.75,3.5,1.5,2.05,6.6 --part paint=ring:-11.25,3.5,0,1.45,8.6 --part paint=ring:-4.75,3.5,0,1.45,8.6 --part gun=box:-.75,16.8,-2.1:.75,18.7,6.3 --part gun=box:-.75,16.8,-7.5:.75,18.7,-4.9
```

Pre sečenja na delove model je pao na 7.500 trouglova bez razlike izbliza; na 6.700 blede linije poklopaca, a na 4.900 se lome stranice trupa.

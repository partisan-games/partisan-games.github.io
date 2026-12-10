# Lancia 1ZM

[model.glb](model.glb) je italijanski oklopni automobil iz Prvog svetskog rata, koji su italijanske jedinice i dalje imale u Jugoslaviji 1941–1943. Napravljen je iz [lancia.fbx](lancia.fbx), čije boje postavlja [paint-vehicles.py](../../../../../scripts/paint-vehicles.py), izvozom iz Blendera, sa istim bojama i istim položajem.

Ima 5.266 trouglova (od 12.578): prvo su uklonjene skrivene strane (10.540), pa je decimiran [skriptom](../../../../../scripts/glb-decimate.py) sa `5270 --texels 1 --shading 3 --tolerance .05`, bez razlike na snimcima. Na 3.950 i 2.670 kupola dobija tamni klin. Posle toga su mitraljezi dobili svoj materijal (crn), gume boju gume, strane su okrenute napolje gde je to moguće (trup je od jednostrukih ploča, pa ga [WarDebris](../../../../../core3d/actor/buildings/WarDebris.js) crta s obe strane), a senke u uglovima su upečene; boje su iz [paint-vehicles.py](../../../../../scripts/paint-vehicles.py) (`GLB_COLOURS`). Zatim Draco: fajl ima 58 KB, a FBX 168 KB. Iz STL-a iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww1/armored%20cars) isti oblik traži 9.400 trouglova, i to jednobojno.

FBX ostaje samo kao izvor i kao primer modela sa mnogo grupa u testu.

Kupola i oba mitraljeza, koja se podižu zajedno, su svoji čvorovi `turret` i `gun` ([glb-turret.py](../../../../../scripts/glb-turret.py)): kupola se okreće, a cevi se podižu od −10° do +30°. Granice su procena, jer izvor za mitraljeze nije nađen; mitraljez na zadnjoj strani trupa miruje.

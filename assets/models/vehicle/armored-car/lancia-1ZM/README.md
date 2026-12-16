# Lancia 1ZM

[model.glb](model.glb) je italijanski oklopni automobil iz Prvog svetskog rata, koji su italijanske jedinice i dalje imale u Jugoslaviji 1941–1943. Izvezen je iz [lancia.fbx](lancia.fbx), čije boje postavlja [paint-vehicles.py](../../../../../scripts/paint-vehicles.py); FBX ostaje kao izvor i kao primer modela sa mnogo grupa u testu. Iz STL-a iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww1/armored%20cars) isti oblik traži više trouglova, i to jednobojno.

Kupola i oba mitraljeza su čvorovi `turret` i `gun` ([glb-turret.py](../../../../../scripts/glb-turret.py)); granice cevi (−10° do +30°) su procena, jer izvor za mitraljeze nije nađen. Mitraljez na zadnjoj strani trupa miruje. Trup je od jednostrukih ploča, pa ga [WarDebris](../../../../../core3d/actor/buildings/WarDebris.js) crta s obe strane.

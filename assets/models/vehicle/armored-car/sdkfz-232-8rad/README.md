# Sd.Kfz. 232 (8-Rad)

[model.glb](model.glb) je nemački osmotočkaš Sd.Kfz. 232, sa topom od 2 cm i ramnom antenom. Izvor su delovi za štampu iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history/tree/main/ww2/armored%20cars/German%20armored%20cars) (`sdkfz232 Pusher-rad`: `sdkfz_232_hull_radio`, `sdkfz_232_radio`, `sdkfz_232_turret`, `sdkfz_232_wheel`). Trup je osmotočkaša. Samo guma je crna (vlasnik). Krstovi su iz [markings.json](../../../../../data/markings.json). Napred je −x. U [bazenu vozila](../../../../../data/ww2Vehicles.json) ispaljuje granatu od 20 mm. U katalogu je među oklopnim vozilima.

Točkovi su čvorovi `wheel-*` ([skript](../../../../../scripts/glb-wheels.py)); upravljaju dve prednje osovine, kao kod Sd.Kfz. 233 i 234, a pravi automobil je upravljao sa svih osam točkova ([izvor](https://en.wikipedia.org/wiki/Sd.Kfz._231_(8-Rad))), ali [wheelMotion](../../../../../core3d/actor/derived/wheelMotion.js) upravlja samo osovinama ispred nepokretnih.

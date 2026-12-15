# T-34-85

[model.glb](model.glb) je vlasnikov `t-34-85_from_call_of_duty.glb` (3. 12. 2026), sa teksturama smanjenim na najviše 512 px. T-34-85, tenk 2. tenkovske brigade NOVJ 1944–45; lak, a sa detaljnim teksturama.

Ima 1515 trouglova, materijala 4, slika 4; fajl 0,19 MB. U katalogu je kao vozilo iz [bazena](../../../../data/ww2Vehicles.json), a nije u nivoima. Autor [mishanoch4](https://sketchfab.com/mishanoch4), [izvorna stranica](https://sketchfab.com/3d-models/t-34-85-from-call-of-duty-5b1c052ab9234095afded8f470ea8f83).

[pixel.glb](pixel.glb), podrazumevani izgled u bazenu i katalogu (vlasnik), je isti model sa slikama svedenim na četvrtinu (128 px trup i kupola, 64 px točkovi i gusenice) i obojenim u 16 boja: zaštitna zelena 4BO u šest tonova, rđa, čađ, čelik, crvena i bela. Piksel uzima boju ostrva UV-a koje ga pokriva najviše, pa se šavovi ne mešaju. Oznake ostaju netaknute, čvorovi i `extras` isti (kupola, top i točkovi se pomeraju). Slike su PNG, uzorkovanje „nearest”, fajl 40 KB (original 127 KB). U katalogu je izgled „Pixel art” (probni; zadat ostaje „Original”). Izrada: `node scripts/glb-draco.mjs --undo pixel.glb`, `python -B scripts/pixel-texture.py GREEN_4BO pixel.glb`, `node scripts/glb-draco.mjs pixel.glb` ([skript](../../../../scripts/pixel-texture.py)).

## Priprema materijala vozila

Šest PNG slika pixel.glb pretvoreno je u bezgubitni WebP, sa istim dekodiranim RGBA pikselima. Završni GLB ima 38.188 umesto 41.232 bajta. Komprimovana geometrija je bajtovski ista, a prikaz pregledan u katalogu. [Ulazi, ponovljivi postupak i merenja](../../../images/sources/vehicles/material-review/README.md).

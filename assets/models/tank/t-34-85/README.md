# T-34-85

[model.glb](model.glb) je vlasnikov `t-34-85_from_call_of_duty.glb` (3. 12. 2026), sa teksturama smanjenim na najviše 512 px. T-34-85, tenk 2. tenkovske brigade NOVJ 1944–45; lak, a sa detaljnim teksturama.

Ima 1515 trouglova, materijala 4, slika 4; fajl 0,19 MB. U katalogu je kao vozilo iz [bazena](../../../../data/ww2Vehicles.json), a nije u nivoima. Autor [mishanoch4](https://sketchfab.com/mishanoch4), [izvorna stranica](https://sketchfab.com/3d-models/t-34-85-from-call-of-duty-5b1c052ab9234095afded8f470ea8f83).

Podrazumevani izgled u bazenu i katalogu, „Pixel art” (vlasnik), je isti model.glb sa četiri slike iz [bazena](../../../../data/ww2Vehicles.json): [pixel-metal.webp](pixel-metal.webp), [pixel-tread.webp](pixel-tread.webp), [pixel-wheel.webp](pixel-wheel.webp) i [pixel-wheel-b.webp](pixel-wheel-b.webp), svedene na četvrtinu (128 px trup i kupola, 64 px točkovi i gusenice) i obojene u 16 boja: zaštitna zelena 4BO u šest tonova, rđa, čađ, čelik, crvena i bela, sa uzorkovanjem „nearest”. Piksel uzima boju ostrva UV-a koje ga pokriva najviše, pa se šavovi ne mešaju ([skript](../../../../scripts/pixel-texture.py)). Oznake su iste kao u izgledu „Original”, iz [markings.json](../../../../data/markings.json).

## Gusenice

U oba izgleda širina i položaj traka podešeni su prema modelu pre ugradnje pokretnih gusenica (`6f80a50d`). U poprečnoj osi modela spoljna i unutrašnja ivica jedne trake su na −34,63 i 35,55, a druge na 251,43 i 321,61. Lokalna ishodišta oba čvora leže na sredini trupa (143,35), odakle se meri razmak za pomeranje gusenica pri skretanju. Zadržani su obris sa strane, UV i korak karike iz postojećih traka. Čeoni pogled u katalogu pokazuje celu donju oklopnu ploču.

## Kupola i cev

U oba izgleda strelice levo i desno okreću kupolu, a gore i dole pomeraju cev između −5° i +20°. U katalogu su izmereni okret od oko 47° i elevacija do +20°. Tačka `muzzle` prati kupolu i cev iz čvora `gun`.

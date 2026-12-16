# Panzer I lowpoly

[model.glb](model.glb) je vlasnikov `panzer_i.glb`, Panzer I iz SketchUp-a, [izvorna stranica](https://sketchfab.com/3d-models/panzer-i-9653826a196d4448a00d25c33a7f43a2). Leži duž x, mitraljezi ka −x. Obojen je u *Dunkelgrau*, kakav je NDH dobila 1942. U katalogu je stavka iz [bazena](../../../../data/ww2Vehicles.json), a nije u nivoima.

Izgledi: podrazumevani „Pixel art” i kamuflaža ([camo.webp](camo.webp), [camo-1.webp](camo-1.webp), [camo-2.webp](camo-2.webp)) na istoj mreži i UV mapi. Nasleđeni krstovi ostaju u atlasu; nisu dokaz oznaka konkretnog primerka NDH. Pomak kupole udesno prati istorijski raspored ([izvor](https://www.historyofwar.org/articles/weapons_panzer_I_ausf_A.html)); precizna mera pomaka nije utvrđena.

Gusenice su blok sa točkovima naslikanim na boku, pa pokretna traka ([glb-belts.py](../../../../scripts/glb-belts.py), `rim`) ide samo ivicom naslikane gusenice, izmerenom sa slike boka, a naslikani bok ostaje. U [bazenu](../../../../data/ww2Vehicles.json) puca iz dva mitraljeza MG 13 ([izvor](https://www.historyofwar.org/articles/weapons_panzer_I_ausf_A.html)), rafalom i štetom mitraljeza.

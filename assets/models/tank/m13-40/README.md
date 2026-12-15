# M13/40

[model.glb](model.glb) je „M13/40” autora mamont nikita ([Sketchfab](https://sketchfab.com/3d-models/m1340-8bc20eb5f26a442fb403885df8d890bc), CC-BY-4.0), italijanski srednji tenk sa topom 47/32 i protivavionskim mitraljezom Breda 38 na kupoli, u peščanoj boji sa slikama. Bio je na ratištu: divizija Littorio u Aprilskom ratu kod Rijeke, a JA ga je imala u plenu 1945 ([tanks.json](../../../../data/theatre/tanks.json)). Slike su smanjene na 512 px i u WebP-u, materijala 5.

Kupola i top su zasebni delovi za igru ([glb-turret.py](../../../../scripts/glb-turret.py)): kupola `turret` je čvor `Object_3` izvora, top `gun` sa maskom čvor `Object_4`, sa granicama dizanja −10° do +20°. Izvajane gusenice zamenjene su glatkim trakama sa 110 karika po strani ([glb-belts.py](../../../../scripts/glb-belts.py), procena kao kod Semovente M42), obavijenim spolja oko gusenice (`convex`), jer obris praćen po visini propada između obrtnih postolja.

Skrivene strane su uklonjene (48.705 → 44.247), pa je model decimiran [skriptom](../../../../scripts/glb-decimate.py) sa `22000 --texels 1 --shading 3` na 18.831 trougao, bez razlike na snimcima; na 16.725 (`--tolerance .005`) i 14.476 (`.006`) povratni valjci postaju uglasti, a glavčina pogonskog točka gubi sliku. Strogim granicama skript ne skida ništa. Fajl je 4,9 MB → 443 KB, sa Dracom.

Meren je po srednjoj razmeri dužine (4,92 m) i širine (2,28 m) pravog ([Wikipedia](https://en.wikipedia.org/wiki/M13/40)), pa je sa mitraljezom na kupoli visok 2,61 m. Napred je +z. U [bazenu vozila](../../../../data/ww2Vehicles.json) i katalogu: Tenkovi.

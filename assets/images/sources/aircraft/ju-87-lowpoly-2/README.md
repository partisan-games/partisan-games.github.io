# Ju 87 lowpoly 2 · novi pixel art

Vlasnikov zahtev: nova tekstura za [Junkers Ju 87 lowpoly 2](http://localhost:8080/pages/catalog.html#3d/avioni/junkers-ju-87-lowpoly-2). Novi crtež je ugrađen u postojeći model; prethodni izgled ostaje u `assets/models/aircraft/junkers-ju-87-lowpoly-2/art-source/model.glb`, registrovan kao **Osnovna** kroz `data/pixelArt.json`.

## Izvor i obim

- `baseline-*` su izvučene slike zatečenog modela, sačuvane radi rasporeda i porekla. Generator nije dobio stare obojene slike.
- `uv-polygons.json` sadrži UV poligone zatečenih materijala, a `uv-guide.png` čist tehnički raspored. Ponavljajuća UV ostrva obrađena su unutar svog pravougaonika; granice mapa nisu granice novog zajedničkog atlasa u modelu, nego raspored za jednu ekonomičnu generaciju.
- `generated.png` je novi crtež ugrađenog `image_gen.imagegen`, iz čistog šablona; stvarni zahtev je u `prompt.txt`. `layout.json` beleži pravougaonike i pripadajuće slike.
- Polazište palete je evropska šema tamnih zelenih gornjih površina i svetloplave donje strane. [Ju 87 Camouflage, University of Chicago](https://penelope.uchicago.edu/encyclopaedia_romana/luftwaffe/ju-87camouflage.html) opisuje RLM 70/71/65; [Italeri uputstvo za Ju 87 B, str. 10–12](https://cdn.simba-dickie-group.de/downloads/510002807/510002807_1-48_Junkers_JU-87B_Stuka_BatoBrit.pdf#page=10) je sekundarni vizuelni uzor. To nije atribucija ovog projektnog modela konkretnoj jedinici ili mestu u Jugoslaviji.
- Postojeći krstovi, čitljivi delovi identifikacije i žute površine preneti su ograničenim maskama iz originala. Repna oznaka je čista dvobojna pixel art varijanta postojećeg geometrijskog obrasca iz `scripts/marking-pictures.py`, sa svetlim rubom i providnom podlogom, bez crvene trake ili belog diska. Ostaje na izvornom UV mestu. Ne izmišljaju se novi kodovi ili jedinica.

## Ponovljiva priprema

`python -B assets/images/sources/aircraft/ju-87-lowpoly-2/prepare.py`

Skript poravnava novi crtež sa rasporedom, pakuje glavne mape na 256 px, bočnu na 512 × 256, a sitne na 64–128 px. Bočna slika je uvećana najbližim pikselom samo radi dodatne gustine nove oznake; ostatak njenog crteža vizuelno je isti. Paleta ima najviše 47 boja, bez ditheringa. Repna oznaka ima dve pune boje, binarnu providnost i nema piksele razmrljanog izvornog amblema. Popravka je ograničena na originalni UV prostor repa, uz proveru jednakosti svih ostalih mapa i piksela izvan te oblasti. Vrednosti iz originalnog kanala sjaja nisu precrtavane; osam osnovnih mapa boje je novo. Ivice donje svetloplave boje i podloga gume tehnički su očišćene da prazna zelena podloga vodiča ne boji UV šavove.

`preparation.json` beleži hashove slika i nepromenjenih binarnih delova. `meshes`, `accessors`, `nodes`, UV podaci, Draco payloadi i animacije porede se sa izvornikom; geometrija, broj trouglova, mere i elisa nisu menjani.

### Staklo i žuta traka

`details.py` čuva šest posebnih plavih nijansi naslikanog stakla, koje je zajednička paleta prethodno pretvarala u zeleno. Okviri kabine ostaju nepromenjeni. Osnovnoj paleti dodate su ove nijanse i puna žuta `(205, 180, 64)` za zadnju traku. Traka je ograničena prema izvornim UV ostrvima i numeričkim položajima površina iz `surface-polygons.json`, izvezenim kroz `export-surface.py` bez renderovanja. Na bočnoj mapi dodatno je ograničena na postojeće mesto trake zbog ponovljenih UV koordinata. Maske `band-*-mask.png`, `glass-mask.png` i `detail-*-region.png` beleže obim lokalnih izmena; oštra repna oznaka je sačuvana.

Vlasnik je izabrao pripremu **bez pregledača**. Pregledane su same teksture i izvršene tehničke provere; prikaz na 3D modelu, oštećenja i prebacivanje izgleda nisu provereni u katalogu niti renderom modela. Unit testovi nisu pokretani.

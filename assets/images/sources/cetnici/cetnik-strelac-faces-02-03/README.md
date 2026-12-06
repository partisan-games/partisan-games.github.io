# Dva dodatna lica četničkog strelca

**Važeća zamena:** [oba ponovo nacrtana lica, usklađena sa paletom glave](redraw-02/README.md). Vlasnik je odbio prvi pokušaj jer svetla sivkasta koža izgleda kao maska. Prethodni izvornici i postupak ispod ostaju kao evidencija odbijenog pokušaja, bez upotrebe u katalogu.

[Odbijeni Mlađi](rejected-face-young.webp) i [odbijeni Mršaviji](rejected-face-lean.webp) su 256 × 256 RGB lossless WebP. Menjana je samo izložena koža lica i obrve na materijalu `skin`; očuvanje okolnih piksela nije sprečilo neusklađenost boje. Kosa, geometrija brade i brkova, oči, usne, šubara, oznaka, uniforma, ruke, kostur i klipovi nisu menjani.

## Uzor i ograničenja

[Izvorna kolor fotografija](../../../../../docs/references/ww2-yu/cetnicke-uniforme/trois-serbes-1913-a1914.jpg): Auguste Léon, **Trois serbes**, Prizren, 7. maj 1913, autochrome na staklu, inventar A1914, Département des Hauts-de-Seine / Musée départemental Albert-Kahn, Archives de la Planète. [Commons i licenca CC0](https://commons.wikimedia.org/wiki/File:Trois_serbes._-_A1914.jpg), [izvorna muzejska evidencija](https://collections.albert-kahn.hauts-de-seine.fr/document/trois-serbes/617a7a40cf8b8968b336ef08), [poreklo i hash fotografije](photo-source.json).

Mlađi prati levog čoveka: punije i kraće lice, mirnije čelo, ravnije obrve, kraći nos sa širim vrhom. Mršaviji prati srednjeg čoveka: duže i uže lice, istaknut duži nos, izraženije jagodice i podočnjaci, bore na čelu i kraj očiju. Starosti su vizuelne procene. Svetla prigušena boja kože prati izvorni kolor; tačna boja dužice nije utvrđena i oči nisu menjane. Nema tvrdnje da su fotografisani ljudi služili u Drugom svetskom ratu ili pripadali četnicima. Preuzete su samo opažene crte lica; postojeća brada modela ostaje i na mlađem licu.

## Generisanje i priprema

Dve zasebne generacije ugrađenim `image_gen.imagegen`: [mlađi izvornik](young-generated.png) i [mršaviji izvornik](lean-generated.png). Generator je dobio samo detaljne tekstualne opise, **bez fotografije i drugih slikovnih priloga**. [Stvarni promptovi, putanje i hashovi](generation.json).

[Postojeći alat](../../../../../assets/images/sources/partizani/savo-pixel-art/extract-uv.py) izvukao je UV i stvarne koordinate iz neizmenjenog FBX-a, bez rendera. [Sačuvani trouglovi kože glave](skin-head-uv.json), [maska lica](face-mask.png) i [tačan postupak registracije](preparation.json) čuvaju pripremu. Upotrebljena je postojeća funkcija `rasterize`, bez izmene skripte; učitana je zasebno jer paket `scipy`, koji ostatak starog alata zahteva, nije dostupan u ovom Pythonu. [Poravnata mlađa zakrpa](mladji-registered.webp) i [mršavija zakrpa](mrsaviji-registered.webp) nanose se isključivo maskom. Pikseli koje koriste ruke, vrat i zaštićeni očni otvori su sačuvani, kao i svi pikseli van maske.

## Katalog i trošak

U [postojećoj registraciji](../../../../../catalog/stories/characters3d.js) dodat je izbor `Lik → Prvobitno/Mlađi/Mršaviji`. Stavka sada koristi već postojeći `infantryStory`, koji podržava zaseban izbor lica kao i kod ostalih pešadinaca; nova funkcionalnost kataloga nije pisana. Ostaju izgledi `Osnovna` i `Pixel art`, isti model i uniforma, a prvi izbor ne nanosi dodatno lice.

Model ima 6.210 trouglova i 10 izvornih grupa materijala kroz dve mreže. Obe male mape dele postojeći materijal; zajedno dodaju približno 14 KiB tekstura, bez novih mreža ili poziva iscrtavanja. U Oštrelju plan navodi 20 četnika; raspodela lica u igri ostaje Claude-u, po [AR-33](../../../../../docs/PLAN.md#ar-33), sva lica pre ponavljanja ([ART](../../../../../docs/ART.md#3d)).

Provereni su dekodiranje WebP, nepromenjeni pikseli van maske i postojeći FBX. Pregledač, Blender render i scene igre nisu pokretani; izgled i promenu izbora u katalogu pregleda vlasnik.

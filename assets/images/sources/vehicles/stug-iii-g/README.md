# StuG III G · Pixel art

[Katalog](http://localhost:8080/pages/catalog.html#3d/tenkovi/stug-iii-g) prikazuje [Pixel art](../../../../models/tank/stug-iii-g/pixel.glb). Tekstura ima mat žutooker oklop sa maslinastim i crvenosmeđim prelazima, izdvojene gumene obruče i tamne čelične gusenice sa svetlijim kontaktnim ivicama. [Izvorni GLB](model-source.glb) služi za pripremu teksture.

## Uzori

Fotografija iz avgusta 1943. prikazuje nemački StuG III na Istočnom frontu i služi kao uzor za oklop i podvozje. Jedinica nije utvrđena. Nijanse su likovna rekonstrukcija trobojne šeme, prema tabeli boja projekta i zabeleženim primerima iz 1943. Vozilo u katalogu nema pripisan broj, jedinicu ili mesto. [Bundesarchiv, Bild 101I-154-1986-05](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_101I-154-1986-05,_Russland,_Sturmgesch%C3%BCtz_III_mit_Seitensch%C3%BCrzen.jpg) · [Boje vozila](../../../../../docs/references/ww2-yu/nemacke-uniforme/istrazivanje.md) · [Restauratorska dokumentacija](https://stalin-line.by/en/proekty-stug-iii/)

## Crtež i ugradnja

[Atlas oklopa](body-generated.png) i [atlas gusenica](tracks-generated.png) nacrtani su ugrađenim generatorom po [UV šablonu oklopa](body-uv-guide.png) i [šablonu gusenica](tracks-uv-guide.png). Stari atlas i arhivske slike služe kao uzor i nisu prosleđeni generatoru. [Promptovi i hashovi](generation.json).

`python -B assets/images/sources/vehicles/stug-iii-g/prepare.py` izvodi dve teksture od 256 × 256 px sa 64 odnosno 24 boje, uz najbliže uzorkovanje. Boja oklopa je produžena preko granica UV ostrva. Dve prazne bočne pločice imaju providan materijal da se kroz njih vidi maskirni oklop. Dva postojeća bočna krsta su premeštena u [kataloške dodatke](../../../../../data/markings.json) na položaje izmerene na originalnom UV-u. Crveni znak iz originalnog atlasa nema potvrđeno poreklo i izostavljen je iz novog crteža.

GLB ima 171.676 bajtova prema 193.908 za prethodni izgled. Čvorovi, komprimovani podaci o položaju, normalama, UV koordinatama i indeksima su identični. Osnovni model ima 12.019 trouglova i tri materijala. Dva krsta koriste postojeći sistem dodataka i jednu zajedničku teksturu oznake.

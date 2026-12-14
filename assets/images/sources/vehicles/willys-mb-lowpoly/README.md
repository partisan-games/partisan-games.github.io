# Novi crtež Willysa MB lowpoly

[Katalog](http://localhost:8080/pages/catalog.html#3d/automobili/willys-mb-lowpoly) koristi dva nova atlasa nacrtana ugrađenim generatorom slika. Identitet materijala prati postojeći vlasnikov model; boja presvlaka prati vlasnikov likovni uzor, bez istorijske tvrdnje o vrsti materijala.

- `original.glb` i `original-*.webp` čuvaju stanje pre izmene.
- `guides.py` pravi čiste UV šablone iz dekodirane kopije modela, bez piksela starih tekstura. `guide-*.png` su mete crtanja.
- `generation.json` čuva upite. `generated-*.png` su neposredni rezultati generatora.
- `prepare.py` poravnava krugove točka i volana, svodi crteže na 256 px i 48 boja bez ditheringa, vraća originalni alfa kanal i pakuje WebP u model. Čvrsti delovi koriste `OPAQUE`, a samo delovi nacrtane meke senke imaju zaseban `BLEND` materijal. Zadržava geometriju, UV koordinate, hijerarhiju, pokretne delove i neosvetljeno senčenje.
- `atlas-*.webp` su konačne slike. `preparation.json` čuva otiske i UV položaje originalnih oznaka. Zajedničko UV ostrvo haube i poda zahteva gornju površinu haube; bočne oznake koriste spoljne površine obe strane. Vrh zvezde je usmeren ka nosu na haubi, odnosno nagore na bokovima.
- Zvezda u krugu je ručno nacrtana geometrijska oznaka od 32 px, odvojena od teksture kao postojeća obična zvezda. Priprema je ponovljivo pravi u `assets/images/markings/white-star-ring.webp`.

Pokretanje pripreme iz korena projekta: `python -B assets/images/sources/vehicles/willys-mb-lowpoly/prepare.py`.

Trošak ostaje 1.036 trouglova, uz četiri materijala u modelu zbog odvojene meke senke; dodaci oznaka dodaju tri mala iscrtavanja. Dva atlasa zauzimaju oko 512 KiB dekodirana kao RGBA. Veća tekstura od izvornika čuva čitljivost šavova i naplatka. Model služi katalogu, bez mnoštva istovremenih primeraka, pa dodatno pojednostavljivanje geometrije nije potrebno.

[Provera](verification.json) beleži poređenje geometrije i pregled u katalogu uz vlasnikovu dozvolu. Pregled obuhvata zdrav model, HIT, DEAD, WRECK, prednji i zadnji ugao i točkove u kretanju. To je agentski pregled, ne vlasnikovo odobrenje konačnog izgleda.

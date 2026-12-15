# Hotchkiss H35 — izgledi

Katalog prikazuje [Dunkelgrau](../../../../pages/catalog.html#3d/tenkovi/hotchkiss-h35). Neizmenjeni [izvorni model](../hotchkiss-h35.glb), sa francuskom kamuflažom, ostaje kao izvor geometrije, ali ga katalog više ne nudi.

Dunkelgrau je nova jednobojna Dunkelgrau RAL 7021 podloga, bez oznaka. Oznake su dodaci u [markings.json](../../../../data/markings.json): ustaničke (crvena petokraka na jednom i [zastava četnika](../../../../pages/oznake.html) na drugom boku, po zahtevu vlasnika) nosi pri učitavanju, a katalog nudi i nemačke krstove i partizanske zvezde na istim mestima, kao i četničke: zastavu na oba boka, na levom 28 × 14 cm, koliko je visoka ravna kosa ploča iznad izbočine. Ustaničke oznake su projektni izbor i nisu potvrđene na referentnim fotografijama.

Boja se oslanja na [projektnu bazu RAL boja](../../../../docs/references/ww2-yu/nemacke-uniforme/istrazivanje.md), približno #2E3234 za ekran, i [istorijske izvore](../../../../docs/references/ww2-yu/oznake-tenkova/README.md). Crno-bele [fotografije ustanika](../../../../docs/references/ww2-yu/ustanicki-tenk/README.md) ne potvrđuju tačnu nijansu ni podtip vozila; H35 ostaje približan postojeći model. Nije pripisana konkretna nemačka jedinica ni taktički broj.

## Crtež iz čistog šablona

[UV šablon](uv-guide.png) izveden je isključivo iz trouglova i UV koordinata izvornog modela: tri kvadratna panela, telo, podvozje i kupola. Ne sadrži piksele prethodne obojene mape. [Novi crtež](paint-source.png) nacrtan je ugrađenim imagegen alatom uz taj neutralni šablon kao jedinu sliku na ulazu; [stvarni prompt](paint-prompt.txt) i [priprema](art.json) su sačuvani. Nove mape boje ne koriste francuski albedo.

Senke su izračunate iz geometrije u Blenderu 4.5, Cycles AO, sa belim materijalima i uklonjenim starim slikama. Izvorne mape su [telo](ao-clean-body.png), [podvozje](ao-clean-running-gear.png) i [kupola](ao-clean-turret.png); parametri su u metapodacima. Model nije ponovo izvezen iz Blendera.

## Resursi

Izgled Dunkelgrau izveden je iz [izvornika](paint-source.png): [telo](dunkelgrau-body.webp), [podvozje](dunkelgrau-running-gear.webp) i [kupola](dunkelgrau-turret.webp). Telo je nekadašnje telo sa krstovima, sa oznakama obrisanim i popunjenim bojom okoline; [sloj krstova](nemacki-markings-layer.png) i [sloj petokrake i trobojke](ustanicki-markings-layer.png) pokazuju gde su oznake bile, pa su dodaci na istim mestima. Nije dodata geometrija. Senke su `ao-clean-*.webp`; `tracks.webp` je mali crtež čelične gusenice.

Tri slike Dunkelgrau su pixel art koji [pixel-paint-glb.py](../../../../scripts/pixel-paint-glb.py) crta ispočetka iz oblika tenka: svetlo po nagibu ploča, senke iz `ao-clean-*.webp`, tamne ivice ploča, istrošene svetle ivice, blato pri dnu; originali su u [art-source](art-source/), a tamošnji [dunkelgrau.glb](art-source/dunkelgrau.glb) nosi kopije, pa ga katalog nudi kao „Osnovna”.

[GLB](dunkelgrau.glb) upućuje na nove mape boje i senki. Francuski izgled učitava originalne ugrađene mape iz zasebnog izvornog GLB-a. [Poreklo i prava modela](../readme.txt) ostaju nepromenjeni.

Geometrija, accessor podaci, UV koordinate, hijerarhija, `gun`/`muzzle`, gusenice i materijali osim izvora slika ostaju isti. Pri pakovanju je svaki accessor poređen sa izvornikom. Skripte i ponašanje igre nisu menjani.

Tri zajedničke spoljašnje AO mape `ao-clean-*.webp` imaju 512 × 512 px. [Ponovljiva priprema](../../../images/sources/vehicles/hotchkiss-h35-ao-512/README.md) čuva tačne prethodne WebP fajlove u `art-source/ao-1024/`, a PNG mastere ostavlja na 1024 px. Bojene mape, oba GLB-a i svi njihovi podaci ostali su bajtovski identični. WebP kodiranje ima izmereno maksimalno odstupanje do 10/255 od umanjenih AO podataka; ne menja se prostor boje.

## Trošak i pregled

4.916 trouglova, šest mesh delova, pet materijala i šest osnovnih poziva za iscrtavanje ostaju isti. Podrazumevani pixel art čita tri albeda od 256 × 256, tri AO mape od 512 × 512 i gusenicu 32 × 64: oko 5,01 MiB RGBA sa mip nivoima. Izvorni izgled ima albeda od 512 px i deli manje AO mape, oko 8,01 MiB. Smanjenje tri AO mape štedi procenjenih 12 MiB po izgledu; zajedno imaju 77.286 umesto 104.038 bajtova. U Kraljevu je jedan tenk; zahvat u geometriji nije potreban.

Pregledane su nove slike boje i senki, proverene relativne putanje i nepromenjenost geometrije. U katalogu su sva tri izgleda pregledana iz više uglova, sa stanjima Pogođen, uništenje i Olupina; [Kraljevo](../../../../scenes/kraljevo/Main.js) vozi ustanički izgled.

Naknadno smanjenje AO mapa provereno je samo numerički, po vlasnikovom izboru bez pregledača; raniji vizuelni pregled iznad odnosi se na prethodni art, ne potvrđuje izgled novih manjih mapa.

**Nemački Hotchkiss u Bosni** je bio bez originalne komandirske kupolice, koju su Nemci obično skidali (zapažanje vlasnika). Na [fotografiji](https://znaci.org/fotografija.php?br=14461) 7. SS divizije, na čelnom tenku „Rose Marie”, na vrhu kupole se vidi otvoren poklopac umesto francuske kupolice; ovaj model još nosi francusku kupolicu.

## Priprema materijala vozila

Izvorni izgled sada ima tri albeda od 512 × 512, pripremljena iz sačuvanih 1024 px WebP ulaza. Smanjenje oslobađa oko 12 MiB RGBA sa mip nivoima. Tri WebP fajla zajedno imaju 23.460 umesto 20.418 bajtova radi bezgubitnog čuvanja umanjenih piksela. Pregledan je izbor Osnovna u katalogu. [Ulazi, ponovljivi postupak i merenja](../../../images/sources/vehicles/material-review/README.md).

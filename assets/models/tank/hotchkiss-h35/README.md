# Hotchkiss H35 — izgledi

Katalog nudi [Ustanički](../../../../pages/catalog.html#3d/tenkovi/hotchkiss-h35/ustanicki), [Nemački](../../../../pages/catalog.html#3d/tenkovi/hotchkiss-h35/nemacki) i [Francuski](../../../../pages/catalog.html#3d/tenkovi/hotchkiss-h35/francuski) izgled. Francuski koristi neizmenjeni [izvorni model](../hotchkiss-h35.glb), sa originalnom kamuflažom i oznakama. Ustanički ostaje prvi izbor.

Nemački i ustanički dele novu jednobojnu Dunkelgrau RAL 7021 podlogu. Nemački nosi krstove, a ustanički crvenu petokraku sa tankim svetlim rubom na jednom i srpsku trobojku (crveno, plavo, belo), bez grba, na drugom boku, po zahtevu vlasnika. Te ustaničke oznake su projektni izbor i nisu potvrđene na referentnim fotografijama. Oklop, podvozje, kupola, sitni tragovi upotrebe i senke inače su potpuno jednaki.

Boja se oslanja na [projektnu bazu RAL boja](../../../../docs/references/ww2-yu/nemacke-uniforme/istrazivanje.md), približno #2E3234 za ekran, i [istorijske izvore](../../../../docs/references/ww2-yu/oznake-tenkova/README.md). Crno-bele [fotografije ustanika](../../../../docs/references/ww2-yu/ustanicki-tenk/README.md) ne potvrđuju tačnu nijansu ni podtip vozila; H35 ostaje približan postojeći model. Nije pripisana konkretna nemačka jedinica ni taktički broj.

## Crtež iz čistog šablona

[UV šablon](uv-guide.png) izveden je isključivo iz trouglova i UV koordinata izvornog modela: tri kvadratna panela, telo, podvozje i kupola. Ne sadrži piksele prethodne obojene mape. [Novi crtež](paint-source.png) nacrtan je ugrađenim imagegen alatom uz taj neutralni šablon kao jedinu sliku na ulazu; [stvarni prompt](paint-prompt.txt) i [priprema](art.json) su sačuvani. Nove mape boje ne koriste francuski albedo.

Senke su izračunate iz geometrije u Blenderu 4.5, Cycles AO, sa belim materijalima i uklonjenim starim slikama. Izvorne mape su [telo](ao-clean-body.png), [podvozje](ao-clean-running-gear.png) i [kupola](ao-clean-turret.png); parametri su u metapodacima. Model nije ponovo izvezen iz Blendera.

## Resursi

Dva nova izgleda izvedena su iz istog [izvornika](paint-source.png) i dele [podvozje](dunkelgrau-running-gear.webp) i [kupolu](dunkelgrau-turret.webp). Nemački koristi [telo sa krstovima](nemacki-dunkelgrau-body.webp) i [sloj krstova](nemacki-markings-layer.png), a ustanički [telo sa ustaničkim oznakama](ustanicki-dunkelgrau-body.webp) i [sloj petokrake i trobojke](ustanicki-markings-layer.png). Oznake su preslikane kroz stvarne UV koordinate na suprotne bočne ploče; van odgovarajućeg sloja svi pikseli ostaju jednaki podlozi. Petokraka je postojeća projektna oznaka iz `scripts/glb-decals.py`, a [trobojka](srpska-trobojka.png) ima tri jednaka vodoravna polja, crveno, plavo i belo odozgo nadole, bez grba. Nije dodata geometrija. Nove zajedničke senke su `ao-clean-*.webp`; `tracks.webp` je postojeći mali crtež čelične gusenice, bez oznaka i kamuflaže.

[Nemački GLB](nemacki-dunkelgrau.glb) i [ustanički GLB](ustanicki-dunkelgrau.glb) upućuju na nove mape boje i senki. Francuski izgled učitava originalne ugrađene mape iz zasebnog izvornog GLB-a. [Poreklo i prava modela](../readme.txt) ostaju nepromenjeni.

Geometrija, accessor podaci, UV koordinate, hijerarhija, `gun`/`muzzle`, gusenice i materijali osim izvora slika ostaju isti. Pri pakovanju je svaki accessor poređen sa izvornikom. Skripte i ponašanje igre nisu menjani.

## Trošak i pregled

4.916 trouglova, šest mesh delova, pet materijala i šest osnovnih poziva za iscrtavanje ostaju isti. Jedan izgled čita tri albeda i tri AO mape od 1024 × 1024 i gusenicu 32 × 64, oko 32 MiB RGBA sa mip nivoima. Dva nova izgleda dele sve mape osim tela sa oznakama; ukupno imaju četiri albeda. U Kraljevu je jedan tenk; zahvat u geometriji nije potreban.

Pregledane su nove slike boje i senki, proverene relativne putanje i nepromenjenost geometrije. Browser nije pokretan. Pregled tri varijacije iz više uglova, pokret kupole i gusenica, Pogođen, aktivno uništenje i Olupina, kao i povezivanje sa Kraljevom, ostaju u [AR-26](../../../../docs/PLAN.md#ar-26).

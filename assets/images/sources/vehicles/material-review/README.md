# Priprema materijala vozila

Ponovljivi postupak koristi tekuće ulaze, čuva ih u before i zapisuje ulazne i izlazne SHA-256 u [preparation.json](preparation.json). [prepare.py](prepare.py) ima faze maps, br50, delivery, materials, opel i archives. Pokreće se iz korena projekta kao python -B assets/images/sources/vehicles/material-review/prepare.py maps, a zatim sa ostalim imenima faza. Završeni izlazi se preskaču. Vraćen sačuvani ulaz može ponovo da se obradi, a nezavisno izmenjen fajl zaustavlja postupak.

## Mape do 512 px

Tri spoljašnja albeda izvornog izgleda Hotchkissa H35 sada imaju 512 × 512. Podrazumevani crtež od 256 px i zajedničke AO mape od 512 px ostaju isti. Izvorni GLB je bajtovski neizmenjen i čita iste relativne putanje. Tri mape zauzimaju 23.460 umesto 20.418 bajtova, a GPU broj teksela pada sa 3.145.728 na 786.432.

Sd.Kfz. 233 ima albedo ploča 512 × 512 umesto 1024 × 1024. Slika guma, UV, normale, svi čvorovi i komprimovani geometrijski tokovi ostaju bajtovski isti. Fajl je 274.984 umesto 348.772 bajta.

Tiger I koristi mapu 512 × 512 umesto 1024 × 1024, a Volkswagen 82E mapu 512 × 256 umesto 1024 × 512. FBX fajlovi i svi čitaoci mapa ostaju isti. To su postojeće teksture, umanjene Lanczos filtrom. Hotchkiss i Sd.Kfz. 233 čuvaju umanjene piksele lossless WebP-om. Dve fotografske mape koriste postojeći standard q90.

## Hrapavost BR 50

Pregled bočno i pod uglom potvrđuje širok, jak odsjaj crno obojenog kotla. Menja se samo zeleni kanal pakovane mape na neprozirnim crnim i crvenim bojenim površinama. Njihova hrapavost ima minimum 217/255. Svetli metalni detalji i ostale površine čuvaju prethodne vrednosti. R i B kanali, albedo sa alfa maskom, prag MASK, paoci, materijali i geometrija ostaju isti.

Ista priprema primenjena je na registrovani izvorni izgled. Bezgubitno čuvanje ostalih kanala uvećava svaki GLB za 117.108 bajtova. To je dorada izgleda, a ne smanjenje fajla. Snimak posle izmene više nema beli široki odsjaj na kotlu, dok metalne poluge ostaju odvojene.

## Pakovanje i jednaki materijali

Oba Sd.Kfz. 222 imaju Draco. Podrazumevani nemački fajl smanjen je sa 485.448 na 287.836 bajtova, izvorni sa 381.628 na 184.012. Poređenje GLTFLoader-om potvrđuje čvorove, trouglove, normale i UV unutar postojećih granica Draco preciznosti. Obe varijacije pregledane su u katalogu, a vožnja okreće sva četiri točka.

T-34-85 pixel.glb je 38.188 umesto 41.232 bajta, a tender BR 57 je 150.124 umesto 151.484. Svaka pretvorena slika ima potpuno iste dekodirane RGBA piksele. Geometrija je ostala sabijena i bajtovski identična.

SU-85 ima četiri umesto šest definicija materijala, a SU-100 dve umesto četiri. Spajaju se samo definicije jednake u svemu osim imenu. Binarnim podacima geometrije nije menjana nijedna vrednost. U istom kataloškom prikazu SU-85 ima 8 umesto 10 poziva crtanja, a SU-100 7 umesto 9. Vožnja i uništenje provereni su na oba, a dve SU-100 gusenice čuvaju zasebne materijale i pomeranje UV-a.

## Čišćenje i arhive

Opelova emisivna slika trupa ima sve RGB kanale nula. Skinuti su njena veza i faktor emisije, a zatim samo taj nekorišćeni texture i image. Efektivna emisija ostaje nula. Isti korak primenjen je na registrovani izvorni izgled. Postupci pixel-models i pixel-textures ne čitaju tu emisivnu sliku. Fajlovi su manji za 276 i 272 bajta.

Tekući Sherman M4 lowpoly, Sd.Kfz. 250/11 i model konjske zaprege nemaju nekorišćene slike. Sve slike imaju čitaoca preko materijala i tekstura, pa se njihovi fajlovi čuvaju.

Arhivskom OBJ čamcu uklonjena je samo MTL veza ka izgubljenoj default-grey.jpg. Siva boja samog materijala i dve postojeće slike ostaju. Arhivski truck-siluete.fbx zadržava iste bajtove. Kod Material.003 i Material.004 difuzna i spekularna boja jesu jednake, ali su svi kanali ispod 0,036, ispod praga 0,1 postojećeg fbx-dull-sheen alata. Nema potvrđene aktivne vizuelne greške. Nijedna arhiva nije dodata u katalog.

## Provere

[verification.json](verification.json) sadrži statičko poređenje GLB parova, čvorova, komprimovanih geometrijskih tokova i identičnih WebP piksela. Upoređeni su kataloški prikazi pre i posle, sa po jednim pregledačem. Pregledan je posebno izvorni Hotchkiss izgled i obe obrađene varijacije Sd.Kfz. 222. Za BR 50 upoređena su dva ugla pod istim svetlom.

Petnaest ciljanih unit provera za pixelArtOriginals, ww2Vehicles i wheelMotion prolazi. Njihovi postojeći THREE.Object3D.add ispisi iz testnih zamena nisu greške rezultata. Dve direktne glb-compare provere Sd.Kfz. 222 prolaze, uz očekivane poruke da headless testna postavka ne učitava blob slike. Zato su slike i prikaz zasebno provereni u pregledaču. Artefakti snimaka i pokreta su u test-results/material-review.


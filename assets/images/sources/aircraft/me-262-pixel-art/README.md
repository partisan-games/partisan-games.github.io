# Me 262 · novi pixel art

Vlasnik je zatražio reference i novu teksturu za [Messerschmitt Me 262](http://localhost:8080/pages/catalog.html#3d/avioni/messerschmitt-me-262). `generated.png` je nov crtež ugrađenog `image_gen.imagegen`, a ne promena palete stare generičke šare. Ulazi su čist numerički UV vodič i [Eduard kolor tabla](../../../../../docs/references/ww2-yu/me-262/README.md); stvarni zahtev je `prompt.txt`, a hashovi su u `generation.json`.

## Raspored i priprema

Izvornik bez SketchUp linija čuva `assets/models/aircraft/messerschmitt-me-262/art-source/model.glb`. Novija geometrijska obrada od 4.956 trouglova sačuvana je u `art-source/geometry.glb`; priprema koristi tu osnovu da ne vrati uklonjene skrivene površine. `baseline-0.png` i `baseline-1.png` su izvorne slike, sačuvane radi razumevanja i porekla; nisu poslati generatoru. Prva je generička ponavljajuća šara, druga ravna smeđa slika okvira kabine. Najraniji izvor sa linijama ostaje odvojeno u `art-source/with-lines.glb`.

`export-uv.py` izdvaja numeričke koordinate površina i UV-a Blenderom, bez renderovanja. `make-guide.py` raspoređuje postojeće koordinate materijala `cammo` na čistom vodiču; `layout.json` čuva jedinstven afini transform koji pokriva ceo njihov obuhvat. UV ima preklopljene projekcije i neobičan obris; ostrva se ne prepakivaju. Nova šara dobija krupne uglaste zelene i smeđemaslinaste površine prema RLM 81/82, bez generičkih ponavljajućih kružnih fleka.

`prepare.py` registruje crtež kroz standardni `KHR_texture_transform` na postojećem materijalu, umesto menjanja UV atributa ili višestrukog ponavljanja stare slike. Svaka ćelija 4 × 4 u normalizovanom crtežu od 1024 px dobija najčešću boju, bez proseka i ditheringa. Logička mreža je 256 × 256, paleta do 24 boje iz korišćenih ostrva, a završna slika 512 × 512 uvećana najbližim pikselom. Boja je produžena četiri logička piksela preko UV ivice. Druga slika je ravna zelena boja postojećih okvira, svedena na 8 × 8. Slike su lossless WebP sa `exact=True`.

Postojeće granice materijala određuju mirnu svetloplavu donju boju `(172,188,190)`, plavo staklo `(81,117,137)` i odvojene zelene okvire `(93,115,69)`. Ne pogađa se nova visoka granica po sredini bokova. Svi ostali ravni materijali, režimi providnosti i detalji ostaju kakvi su bili. Izvor nije imao nacionalne oznake, brojeve ili trake; nove nisu dodate sa referentne table.

Ponovljiva priprema: `python -B assets/images/sources/aircraft/me-262-pixel-art/prepare.py`. Pixel art je podrazumevan kroz `data/ww2Aircraft.json`; `data/pixelArt.json` povezuje alternativne izvorne mape kao **Osnovna**. Katalog menja mape; potpune izvorne materijale i njihove stare ravne boje čuva sam izvorni GLB.

## Obim i provera

`preparation.json` beleži hashove slika i nepromenjenih binarnih delova. Trouglovi, topologija, položaji, normale, UV atributi, kostur, čvorovi i animacije ostaju potpuno isti kao u novijoj osnovi `art-source/geometry.glb`. Linije i uklonjene skrivene površine nisu vraćene. Promenjeni su samo mape i podešavanja materijala/samplera potrebna za prikaz.

Trošak ostaje 4.956 trouglova i deset površinskih primitiva sa deset korišćenih materijala. Nova glavna mapa od 512 px zamenjuje ponavljajuću mapu od 256 px, dok je jednobojna sekundarna smanjena sa 256 na 8 px. Broj poziva za iscrtavanje nije povećan. Završni GLB ima oko 52 KiB. Model je samo u katalogu; ovaj zadatak za teksturu čuva rezultat odvojene geometrijske obrade.

Pregledani su stvarni 2D vodič, referentna tabla i završna mapa. Geometrija i registracija provereni su numerički. Pregledač i render modela nisu pokretani: izgled pod svetlom, UV šavovi na modelu, alternativni prikaz i faze oštećenja nisu vizuelno potvrđeni. Testovi nisu pokretani.

## Nacrtana donja oplata

Po zahtevu da donja strana dobije više detalja, `underside-generated.png` je zaseban nov crtež generatora na `underside-guide.png`, uz istu Eduard referencu. Stvarni prompt je `underside-prompt.txt`, a poreklo je u `underside-generation.json`. Osnova ostaje mirna RLM 76 svetloplava, sa spojevima panela, servisnim poklopcima, zatvorenim poklopcima stajnog trapa i blagim tragovima uz zadnje krajeve gondola motora. To je likovna rekonstrukcija rasporeda prema referentnoj tabli, bez tvrdnje o tačnom primerku. Oznake i nove fizičke rupe nisu dodate.

Materijal `material_6` ranije nije imao UV atribut. `underside.mjs --guide` numerički projektuje samo tih 698 postojećih trouglova na jednu donju mapu; `python -B prepare_underside.py` iz tog zapisa pravi čist vodič, bez renderovanja. Pri pakovanju `underside.mjs` dodaje UV koordinate za 490 njegovih postojećih temena, kao zaseban nekomprimovan atribut uz postojeći Draco payload. Sve pozicije, normale, indeksi, oblik i prethodno postojeći UV atributi ostaju isti. Postojeći Three.js učitavač podržava mešanje Draco atributa i dodatnog UV atributa. Nema novih trouglova, materijala ili poziva za iscrtavanje.

`prepare_underside.py` čuva tanke nacrtane spojeve na logičkoj mreži 512 × 512, modalnim izborom ćelija 2 × 2 u normalizovanom crtežu od 1024 px; grublja mreža gornjeg crteža brisala bi te linije. Paleta ima najviše 16 boja bez ditheringa, dominantna svetloplava je usklađena sa `(172,188,190)`, a generisani tamni spoljašnji obris uklonjen je iz uskog ruba pre produžavanja boje preko UV granice. `underside.webp` je dodatna lossless WebP mapa od 512 px; `underside-mask.png` beleži korišćene površine. Završni model ima tri mape i oko 68 KiB, uz istih 4.956 trouglova i deset crtanja. Raniji opis dve mape odnosi se na osnovnu pripremu gornjeg crteža.

Glavni `prepare.py` ponavlja i ovaj korak. `upper-preserved.json` čuva hash prihvaćene gornje slike i njen materijal; priprema zahteva njihovu potpunu jednakost. Donji korak dodatno dekodira završni model i poredi pozicije, normale, indekse i nove UV vrednosti. Ove provere potvrđuju podatke i čuvanje gornjeg arta; donja strana nije vizuelno proverena u katalogu ili renderom.

Naknadni [pregled materijala](../material-review/README.md) ispravlja pet ravnih nijansi zaostalih iz SketchUp izvoza, uz iste RGB boje u pravilnom linearnom zapisu, istu alfu i hrapavost. Izmene su i u ovom `prepare.py`, da ponavljanje ne vrati stare faktore. Glavni crtež, donja slika i plava kabina ostaju isti. U ovoj naknadnoj proveri pregledan je početni bočni kadar pre i posle; cela donja strana i dalje nije vizuelno potvrđena. `preparation.json` čuva i prethodni hash slikanja i aktuelni hash posle dorade materijala, sa vezom ka zasebnom postupku.

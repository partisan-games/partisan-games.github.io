# PLAN

Otvoreni poslovi projekta, bez istorije.

| # | ID | Posao | Status |
|---|---|---|---|
| 46 | [BRZO-UCITAVANJE](#brzo-ucitavanje) | Codexov top u Dalmaciji i završna provera učitavanja svih WW2 igara u pregledaču | 📋 TODO |
| 86 | [PALETE-TEKSTURA](#palete-tekstura) | Codex · Masovna obrada je primenjena. Završna provera je odložena po nalogu vlasnika | Odloženo |
| 91 | POPISI-3D | Codex · Popisi stvarnih resursa preostalih 3D WW2 igara po uzoru na Kraljevo | U radu |

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

Urađena stavka se briše, a trajne odluke idu u matične dokumente. ID-jevi se ne koriste ponovo. [Podela znanja](DOCS.md#gde-pripada-znanje)

<a id="brzo-ucitavanje"></a>
## BRZO-UCITAVANJE · Od naslovne do prvog kadra kojim igrač upravlja

**Obim.** Svih 19 WW2 igara iz [games.js](../games.js), prvenstveno na telefonu. Obuhvati ulazak sa naslovne, direktnu adresu i izbor ili Start, uz postojeći brzi „Play Again”. Zajednički tok uvodi se igru po igru. Katalog, Moon Landing, ostale igre van WW2, vidno polje i rezolucija van su obima.

**Polazište.** `dc99f325` i radno stablo. Uvodni prozor se pokazuje odmah, dok `init()` učitava iza njega, a u 3D igrama, osim na telefonu, iza njega kulja dim; Start i naplata čekaju kraj učitavanja i `prepare(choice)`. U 3D igrama posle izbora ostaje samo izabrano vozilo, oružje ili avion, a Kraljevo borce pravi dok igrač bira. [SceneManager](../scenes/SceneManager.js), [Scene.play](../core/Scene.js), [Kraljevo](../scenes/kraljevo/Main.js).

Za svaku preostalu 3D WW2 igru koristi [studiju slučaja Kraljeva](OPTIMIZACIJA.md#studija-kraljevo). Kreni od popisa resursa te igre i primeni odgovarajuće mere redom iz [postupka](OPTIMIZACIJA.md#postupak-iz-kraljeva).

1. [ ] **Dalmacija · Jedan model poljskog topa (Codex).** Primeni prikaz oštećenja iz Kraljeva na aktivni top i tri olupine pored puta. Izbaci `field-gun-75-hit.glb` (48.304 B) i `field-gun-75-wreck.glb` (80.720 B) iz učitavanja igre. U mobilnom pregledaču sa praznim kešom potvrdi da se od modela topa učitava samo `field-gun-75.glb`, da vozilo može da pregazi aktivni top i nastavi vožnju i da se sve tri olupine mogu odgurati. [Učitavanje](../scenes/dalmatia/enemies.js#L20), [Aktivni top](../scenes/dalmatia/Main.js#L221), [Olupine](../scenes/dalmatia/warTraces.js#L97), [Prikaz oštećenja](../core3d/actor/artillery/FieldGunDamage.js).

2. [ ] **Potvrdi ceo tok u pregledaču.** Za svih 19 igara prođi od naslovne do prve komande, uz usporen resurs: ulaz sa naslovne, direktna adresa, brz i kasan izbor, igra za dvoje, nastavak već plaćene igre, spor ili neuspešan zahtev, izlazak usred učitavanja i „Play Again”. Posao odložen iza Starta mora da stigne do prve upotrebe bez zastoja prvih kadrova. Proveri postojeći budžet učitavanja za put do prvog upravljanja. [Budžet](OPTIMIZACIJA.md#ciljevi), [Testovi animacije novčića](../tests/smoke/coin-loading.spec.js), [Testovi ponovne partije](../tests/smoke/play-again.spec.js).

<a id="palete-tekstura"></a>
## PALETE-TEKSTURA · Sve teksture kataloških eksponata

**Primenjeno.** Masovna obrada je smanjila **588 fajlova** za **34.594.073 B**. Na 3D otpada **11.017.309 B**, a na 2D **23.576.764 B**. Obrada je zadržala fajlove gde probni izvoz povećava veličinu. Dva Willys modela obrađena su van sandboxa i zajedno su manja **19.484 B**. Popis za Kraljevo ažuriran je na nove veličine.

**Obim.** Ceo katalog 2D i 3D eksponata, uključujući podrazumevane i dodatne izglede, lica, dodatke, oznake, oružje, stanja oštećenja i mobilne mape istih eksponata. Proveri spoljne slike, slike ugrađene u modele i mape generisane u radu. Katalog služi za popis i vizuelni pregled. Učitavanje stranice kataloga i njen interfejs pripadaju drugom poslu. Deljene teksture obradi jednom, uz popis svake upotrebe i provere u pogođenim igrama.

**Predlog granica po bojenoj slici.** Do **16 boja** za lice kao zaseban isečak, oznaku i jednostavnu teksturu jednog materijala. Do **32 boje** za običnu teksturu ili atlas lika, vozila, predmeta ili 2D sprite. Do **64 boje** za složen atlas sa više materijala, kamuflažu ili višebojnu 2D ilustraciju kada 32 gubi važan detalj. Brojimo jedinstvene RGB vrednosti u dekodiranom fajlu za sve piksele sa alfom većom od nule. Alfu proveravamo zasebno. Tehničke mape kao što su normale, hrapavost i maske popisujemo i proveravamo prema tome koje podatke čuvaju. Granice palete važe za mape boje. Svako traženo odstupanje od 64 boje ide vlasniku uz snimak, razlog i cenu u bajtovima, bez samostalnog odobravanja.

**Predlog kompresije.** Posle svođenja palete finalni pixel art izvezi kao WebP bez gubitaka sa `method=6` i `quality=100` u Pillowu. Za providne slike uključi `exact=True` gde postojeći art čuva boje ispod potpuno providnih piksela. Dekodirani pikseli i alfa treba da odgovaraju pripremljenoj slici. Za fotografsku teksturu ili meki prelaz koji vlasnik odobri izvan granice palete, probaj WebP sa gubitkom na `quality=85`, uz poređenje u katalogu. Tehničke mape drži u formatu koji čuva njihove kanale bez gubitaka. Isti postupak važi za spoljne i ugrađene slike. [Postojeća pravila WebP-a](ART.md#3d), [Postojeći izvoz](../scripts/pixel-textures.py).

**Veličina je uslov za zamenu.** Pre zamene uporedi bajtove svake nove teksture sa bajtovima teksture koja se trenutno učitava. Za ugrađenu sliku proveri i veličinu celog isporučenog modela. Zamena prolazi samo ako ni tekstura ni model ne porastu. Među kandidatima koji prođu proveru palete, alfe i izgleda izaberi najmanji. Ako svi prihvatljivi pokušaji povećavaju fajl, zadrži postojeći resurs i nastavi obradu te stavke drugim podešavanjem. Kontrolni primer je list vrbe, gde WebP bez gubitka ima 1.930 B, a Q85 daje 4.916 B.

**Rezolucija se bira po najvećoj dimenziji objekta u igri.** Meri model posle skaliranja u sceni. Kataloška mera služi za prvi popis, a merodavna je skala potrošača u igri. Granice se odnose na najdužu stranu teksture.

| Najveća dimenzija modela | Plafon teksture |
|---|---:|
| Manja od 0,50 m | 128 px |
| Od 0,50 m do 1,50 m | 256 px |
| Preko 1,50 m, ljudi i vozila | 512 px |
| Scenografija i ostali modeli preko 1,50 m | 256 px kao polazište |

Ograde, kapije, suvozidi, džakovi, barijere i slični zakloni imaju plafon od 256 px bez obzira na dužinu. Isto važi za običnu scenografiju. Teksture od 512 px prvenstveno pripadaju ljudima i vozilima, uključujući letelice i brodove. Za ostale veće objekte kreni od 256 px i traži 512 px ako poređenje pokaže da bitan detalj nestaje.

Smanji samo teksture veće od plafona i sačuvaj proporcije slike. Model kome boju daju materijali ili temena zadržava taj prikaz. Kod deljenog atlasa primeni najviši plafon koji opravdava neki od potrošača, a teksturu proveri tamo gde se vidi najkrupnije. Ako jedna mapa služi ogradi i detaljnijem objektu, proveri oba prikaza. U katalogu izbliza i u veličini igre proveri lica, oznake, tanke ivice i siluetu providnih mapa. Ako se gubi bitan detalj, prvo probaj gušći raspored korišćenih UV polja. Tekstura preko 512 px dolazi u obzir izuzetno, uz poređenje sa verzijom od 512 px i potvrdu vlasnika. Primer za probu je jedinstven atlas velike zgrade sa prozorima i vratima. U popis upiši veličinu objekta u igri, plafon, bajtove fajla i dimenzije teksture pre i posle. [Postojeća pravila za atlase](OBRADA-3D.md#obavezne-optimizacije).

**Polazište i prioritet.** Prvo obradi 3D. Pregled u `tmp/analiza-tekstura.html` ima 1.404 slike za 3D katalog, sa postojećih 37,03 MB i **10,73 MB moguće uštede na 404 slike**. Samo spuštanje rezolucije daje **2,79 MB na 65 slika** i ulazi u taj zbir. Tabela ima 140 3D mapa iznad predloženog plafona rezolucije. Za 2D je evidentirano 350 slika i **23,42 MB moguće uštede**. Ušteda u pojedinačnoj igri zavisi od toga koje slike preuzme. Probni WebP je kodiran bez gubitaka sa `method=4` i `quality=75`. Konačna verzija i ušteda potvrđuju se posle pregleda kandidata. [Indeks](../catalog/storyIndex.json), [Priprema tekstura](../scripts/pixel-textures.py#L41), [Pravila arta](ART.md#generisan-pixel-art).

1. [ ] **Zaključaj početne mere i redosled obrade.** Uzmi ažuriranu tabelu kao početni popis. Za svaki veliki kandidat potvrdi model, teksturu, potrošače u igrama i njihovu stvarnu skalu. Dovrši otvorene provere iz tabele, uključujući dodatke, mobilne varijante i ugrađene slike kojima nedostaje potvrda prikaza. Odvoj zbir jedinstvenih fajlova od prenosa po igri sa praznim kešom. U svakoj grupi poređaj fajlove po razlici u bajtovima, a pri sličnoj uštedi daj prednost fajlu koji zadržava početak igre ili ga deli više igara. [Obilazak kataloga](../scripts/catalog-triangles.mjs#L27), [Učitavač](../core3d/loaders.js), [Popis Kraljeva](../tmp/kraljevo-popis-modela.md).

2. [ ] **Po teksturi pronađi najmanji prihvatljiv izvoz.** Uporedi original, samo novu kompresiju, svedenu paletu pri sadašnjim dimenzijama i paletu sa nižom rezolucijom. Za 3D probaj relevantne stepene 128, 256 i 512 px u okviru plafona i postojećih dimenzija. Za svaku mapu probaj dozvoljenu paletu i jedan manji broj boja kada može da zadrži važne oznake, lice ili materijal. Čuvaj paletu iz korišćenih UV ostrva, alfa profil, ivice i šavove. Za ponovljene površine probaj manju zajedničku pločicu, a isti već korišćeni raster deli samo ako raspored UV, način čitanja mape i providnost odgovaraju svim potrošačima. Uporedi probni i završni WebP bez gubitaka po stvarnim bajtovima. WebP sa gubitkom razmatraj po pravilu kompresije iznad, uz ponovno brojanje boja posle dekodiranja. Izaberi najmanji fajl koji prolazi sve provere. Ako smanjenje oslobodi bajtove samo u slici ugrađenoj u GLB, potvrdi i veličinu gotovog GLB-a. [Postupak za 3D art](../.agents/skills/game-actor-art-3d/SKILL.md), [Poređenje u pregledaču](TESTING.md#smoke-i-probe).

3. [ ] **Proveri mali prvi paket u Kraljevu.** Feldgrau, pet fasadnih WebP mapa i deljeni atlas ograde trenutno nose oko **251 kB probne uštede**. Poredi Feldgrau na liku, fasade na ulici i atlas ograde na svim njegovim potrošačima, uključujući stražarsku kulu i zidanu zgradu. Ograda je u probi pala sa 74,3 na 20,2 kB. Zatim probaj imenovane suvozide i lukove od džakova na 256 px, sa odvojenom proverom tehničke mape suvozida. Potvrdi u mobilnom Kraljevu pre ili posle izbora gde stiže svaki fajl, pa ažuriraj popis. Ovo je kalibracija postupka za ostale grupe. [Poređenje u katalogu](TESTING.md#smoke-i-probe), [Popis Kraljeva](../tmp/kraljevo-popis-modela.md).

4. [ ] **Obradi preostale 3D mape, počev od najtežih i deljenih.** U scenografiji prvo prođi ograde, suvozide, džakove i ponavljane mape kamena, betona i drveta na 256 px. Tri visoka kandidata su betonska tekstura kod spomenika u Kosovskoj Mitrovici, bombardovana seoska kuća i atlas lica Popa Vlade. Kod likova i vozila kreni od najvećih podrazumevanih mapa, kao kod nemačkog pešadijskog strelca i Panzer III, pa obradi ostale izglede i zasebne mape lica i oznaka. Kandidat koji menja izgled vidi se u katalogu pre primene. Za svaki deljeni resurs proveri najveći prikaz i pogođene igre. Zaključi 3D paket sa stvarnim uštedama i razlozima za teksture koje ostaju u trenutnoj verziji ili čekaju izuzetak. [Pravila 3D obrade](OBRADA-3D.md#obavezne-optimizacije), [Varijacije u katalogu](KATALOG.md#stavke-kataloga-i-varijante).

5. [ ] **Obradi velike 2D atlase posle 3D paketa.** Počni od četiri MFP atlasa sa oko **1,74 MB probne uštede**, zatim od Elefanta, strelca iz Advance i višekadrovskih atlasa partizanki i partizana. Prvo menjaj paletu i kompresiju pri sadašnjoj rezoluciji. Čuvaj granice kadrova, prozirnost, orijentaciju, ose i pomake svih stanja. Menjuj rezoluciju 2D atlasa samo uz proveru svih zavisnih koordinata kadrova i merenje u igri. Pregledaj ceo ciklus karakterističnih animacija i oštećenja. Ako jedan atlas u tabeli nije deo početnog učitavanja igre, knjiži uštedu na njegovom stvarnom mestu. [2D atlasi brodova](../core/actor/soldiers/reinforcementArt.js), [Atlasi Advance](../core/actor/advanceArt.js).

6. [ ] **Potvrdi ukupnu i stvarnu uštedu.** Završna tabela po teksturi prikazuje početne i nove bajtove, dimenzije, broj boja, ishod vizuelne provere i potrošače. Posebno prikaži razliku preuzimanja od ulaza do igre na telefonu, prelaze posle prvog kadra i teksture koje se učitavaju samo za alternativni izgled. Izveštaj razlikuje uštedu fajla od manje memorije dekodirane teksture usled niže rezolucije. Upiši odobrene limite u pravila arta. Dodaj proveru plafona, boja i režima kompresije za spoljne i ugrađene slike u postojeće provere projekta i pokaži da otkriva namerno vraćenu preveliku ili preskupu varijantu. [Provere projekta](../scripts/check-project.js), [Merenje učitavanja](TESTING.md#smoke-i-probe).

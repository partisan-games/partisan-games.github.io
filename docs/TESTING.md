# Testing

Komande, pravila pisanja testova i granice onoga što provere dokazuju. Izvršavanje prati dozvole iz [DOCS](DOCS.md); preostali posao je u [PLAN-u](PLAN.md). Dnevnik pojedinačnih prolaza se ne vodi: šta je provereno vidi se iz samih testova, a raniji prolaz ne dokazuje sadašnju radnu verziju.

## Komande

| Komanda | Obuhvat |
|---|---|
| `npx eslint <putanje>` | Ciljana provera bez automatskih ispravki. |
| `npm run lint:check` | Ceo lint bez ispravki, pada i na upozorenje; tako ga pokreće CI. `npm run lint` je isto sa `--fix` i može izmeniti kod. |
| `node --import ./tests/unit/setup/register.js --test <test>` | Ciljana Node provera. |
| `npm test` | Cela unit serija. |
| `npm run check` | Importi i izvezena imena, import mapa svake strane ista kao u `index.html` (iz nje čita i resolver testova), literalne putanje resursa, scene kartica, slaganje kartica na početnoj sa [games.js](../games.js), datirani zapisi u pravilima, linkovi u Markdown fajlovima na nepostojeći fajl ili naslov i GLB modeli iste geometrije (boja je izgled sa `materials`, ne kopija). |
| `npm run verify` | Lint sa ispravkama, unit serija, provera projekta i smoke; pred komit kad ga vlasnik traži ([DOCS](DOCS.md#rad-agenata)). |
| `npm run smoke` | Chromium specifikacije iz [tests/smoke](../tests/smoke/). |
| `npm run probe -- <adresa> [koraci]` | Jedna igra ili priča, stvarni ulaz, `eval:` i `shot`; alat pokreće i gasi svoj server. `--touch` glumi telefon, `--size=390x844` njegov ekran, korak `zoom:2` uvećava stranicu kao razmaknuti prsti, pa se vidi samo njen deo, `--slow=1600` sporu vezu u kilobitima u sekundi, `--gpu` crta na grafičkoj kartici mašine umesto softverskog WebGL-a, za merenje vremena kadrova. |
| `npm run mobile-check -- [igre]` | Igre sa početne kao na položenom telefonu (dodir, sporiji procesor): greške, elementi van ekrana ili preklopljeni, dugmad bez dejstva, pauza, nastavak, ponovna igra posle poraza i povratak na naslovnu dodirom, vreme kadra i, za 3D, pozivi za crtanje i trouglovi. Sa `--portrait` proverava uspravan telefon: zahtev da se okrene i povratak na naslovnu; `--size=667x375` manji ekran; `--shots` čuva startni ekran i igru u `test-results/mobile/`, za proveru čitljivosti okom; `--play[=240]` samo igra svaku igru nasumičnim dodirima, i sa dva prsta odjednom, do pobede ili poraza, i javlja ishod i vreme, ili `none` sa snimkom `<igra>-none.png` ako ga nema u zadatim sekundama. Vreme kadra bez grafičke kartice je grubo; brojevi su tačni. |
| `npm run load-size -- [igre] [--slow=kbit]` | Vreme do spremne igre na hladnom kešu i megabajti koje igra sa početne učitava pre Starta, ukupno i preko mreže, sabijeno gzip-om kao što šalje GitHub Pages, po vrsti (modeli, animacije, teksture, kod), svaki fajl jednom, kao kad server dozvoli keš; `LOAD_SIZE_FILES=20` dodaje najveće fajlove, a `--slow` sporu vezu kao kod `probe`. Lokalni server ne šalje zaglavlja za keš, pa pregledač isti fajl koji traži više puta odjednom zaista i preuzima više puta. |
| `npm run catalog-address -- <deo imena>` | Vlasnikov link na svaku stavku kataloga čije ime sadrži tekst, kako ga pravi `addressOf` ([KATALOG](KATALOG.md)). |
| `npm run catalog-index` | Piše [indeks kataloga](../catalog/storyIndex.json) iz [priča](../catalog/stories/index.js); posle dodate, preimenovane ili premeštene priče, jer unit test pada dok indeks zaostaje ([KATALOG](KATALOG.md)). |

Za browser je potreban Chromium.

Na Windowsu sandbox može odbiti čitanje postojećeg foldera i prikazati njegove fajlove kao obrisane u `git status`. To nije dokaz da je resurs povučen. Sadržaj i proveru potvrdi zasebno odobrenom komandom van sandboxa, po [pravilima čitanja](../AGENTS.md), bez promene ACL-a.

## Provera tekstura

Za izdvajanje potvrđene upotrebe dodaj `--game-requests tmp/inventory-refresh-results.json` komandi `npm run audit:textures --`. JSON i CSV tada navode `observedGames`, a [HTML pregled](../tmp/provera-tekstura.html) može prikazati samo nalaze iz tih sesija. Slike ugrađene u zatraženi GLB nasleđuju njegovu upotrebu; izostanak slike iz probe ne znači da je nekorišćena. Oznaka upotrebe ne menja plafone, greške ni ishod provere.

Potvrđene zamene putanja vode [textureReplacements](../data/textureReplacements.json), da ih i podrazumevana provera vidi pre obnove polaznog kataloga. Novi resurs nasleđuje potvrđene kataloške veze i plafone starog; nedostajući novi fajl je greška. Za dodatni izveštaj može se dodati `--replacements <JSON>` sa `files` koji sadrže `beforeFile` i `file`; argument može da se ponovi. Veze ostaju u `confirmedReplacements`. Slike iz `assets/images/` koje su igre stvarno zatražile ulaze u pregled i kada još nisu bile u polaznom katalogu.

Podrazumevana provera uključuje i spoljne slike iz registra [pixelArt](../data/pixelArt.json): ravne veze `original` nasleđuju poznate kataloške potrošače i plafone izvora, a `variantOf` označava poreklo. Izvor ostaje zaseban nalaz kada je i dalje prisutan; varijanta nije potvrda njegovog uklanjanja. Nedostajući registrovani cilj je greška. Kod rečnika materijala, slike za poređenje povezuju se sa registrovanim modelom; rečnik nije putanja jedne slike.

`npm run audit:textures` čita aktuelne spoljne slike i slike ugrađene u GLB i piše [JSON](../tmp/provera-tekstura.json) i [CSV](../tmp/provera-tekstura.csv). `npm run check:textures` radi isti pregled i vraća neuspeh kada postoji prekoračenje ili greška čitanja. Potrebni su Python, Pillow, NumPy, Node i instalirane npm zavisnosti projekta. [Test provere](../tests/tools/test_texture_audit.py) pokreće se sa `python tests/tools/test_texture_audit.py`; namerno prevelika slika sa previše boja i WebP-om sa gubitkom mora biti otkrivena.

Polazni [popis kataloga](../tmp/analiza-tekstura.html) i [registar modela i izgleda](../scripts/catalog-model-consumers.mjs) daju poznate potrošače. Veza sa registrovanim modelom ne dokazuje njegovu konačnu skalu u igri. Izveštaj razlikuje granice iz polaznog popisa, deklarisanih mera i privremene granice bez potvrđenog potrošača. Alat uključuje i nove slike iz foldera modela; to je širi skup od resursa koje igre preuzimaju. Izvorne slike iz `art-source` uključene su kada ih katalog zatraži ili ih registrovani model navodi za poređenje. Stare putanje kojih više nema posebno se vode kao povučene stavke polaznog popisa, a ne kao dokaz greške sadašnjeg kataloga. Sve slike u GLB-u čitaju se iz aktuelne strukture, a tehničke uloge iz sadašnjih materijala: stari indeks slike nije pouzdan posle prepakivanja modela.

Boje se broje iz dekodiranih RGB piksela čija alfa nije nula. Alfa, rezolucija, format, vrsta WebP-a i memorija jednog RGBA nivoa vode se zasebno. Mipmape i ostala GPU izdvajanja nisu deo tog broja. Podešavanja `method` i `quality` nisu zapisana kao proverljive oznake WebP-a: ispravan postupak izvoza se potvrđuje kodom izvoza i poređenjem pripremljenih i dekodiranih piksela. Manja slika na disku ne dokazuje manju dekodiranu memoriju. Tehnička mapa nema ograničenje broja RGB boja, ali mora čuvati svoje kanale bez gubitaka. Izveštaj nije vizuelno odobrenje, merenje vremena igre ni novi popis stvarnih zahteva; za to služe postojeće provere igara i [pravila arta](ART.md#paleta-i-kompresija-tekstura).

Za dodatne pokušaje služi `python scripts/texture-candidates.py --observed`: podrazumevano piše samo rezultat; `--apply` zamenjuje manje WebP fajlove i ugrađene slike tek kada je i ceo GLB manji. Kandidati drugih spoljnih formata traže povezivanje potrošača. [Test](../tests/tools/test_texture_candidates.py) proverava alfu, tehničke kanale i očuvanje geometrije pri prepakivanju. Numerička granica greške odbacuje grube promene, ali ne dokazuje izgled. Visinske mape i slike koje služe i kao boja i kao reljef ostaju tehnički podaci.

## Trajanje provera

- **Granica.** Ceo `npm run verify` traje dva do tri minuta, a nijedna provera ne sme da traje duže od pet: posle pet minuta se obustavlja, gasi se server na portu 4173 i javlja šta je stalo, umesto da se čeka.
- **Port.** Port 4173 ([serve.js](../scripts/serve.js)) služi samo testovima i probi; vlasnik gleda sajt na 8080 (`npm start`). Skripta koja pokrene `serve.js` u pozadini ostavlja port zauzet, pa se proces posle gasi, inače sledeći smoke koristi zastareli server; pre pokretanja se proverava da port nije zauzet.
- **Posle pada** se ponovo pokreće samo fajl koji je pao, a ceo `verify` tek jednom na kraju, kad svi popravljeni fajlovi prolaze. Fajl koji je pao čita se iz `location:` u TAP izlazu; `--test-name-pattern` preko cele serije i dalje učitava sve testove i traje koliko `npm test`.
- **Memorija ili visi.** Test koji pukne zbog memorije (`heap out of memory`, `Array buffer allocation failed`) ili visi ne pokreće se ponovo dok se ne nađe uzrok u kodu.

## Pisanje unit testova (`tests/unit/`)

Test stoji u podfolderu kao kod koji proverava: `core`, `core3d`, `ui`, `catalog`, `pages`, `scripts`, `data`, `assets`, a test jedne igre u `scenes/<igra>`; `project` je za proveru celog projekta (lint). Pomoćni fajlovi su u `helpers`, `setup` i `fixtures`.

### Pravi delovi umesto lažnih

- **Stvarno telo i saradnici.** Test koristi stvarno telo i relevantan lanac saradnika; stub koji uvek prihvata napad ne dokazuje red, prekid ili odloženi udar. Blok proverava svoje sposobnosti, scena sastavljanje, a nivo svoja pravila.
- **Zamenjuje se samo skupo ili nedostupno:** fajlovi modela, WebGL, slike i zvuk. Telo lika pravi se kao u igri, a dužine poteza računa `clipLengths` iz opisa lika, sa lažnim snimcima pokreta istih imena, kao u [ostreljLooks](../tests/unit/scenes/ostrelj/ostreljLooks.test.js).
- **Zamena ne prihvata više od pravog dela.** Lažno telo koje prihvata svaki potez sakrilo je da pravo telo odbija pozdrav za koji ne zna dužinu.
- **Nivo.** Lint i testovi blokova ne dokazuju da nivo radi. Izmena nivoa dobija test koji sa pravim modulima i modelima prolazi njegove ključne puteve: hitac igrača od tastera do štete na meti, mesto montiranih delova u okviru roditelja i dolazak do svakog zaustavljanja i ishoda. Scena se pravi kao `Object.create(Scena.prototype)` sa potrebnim poljima, kao u [ostreljGun](../tests/unit/scenes/ostrelj/ostreljGun.test.js); geometrija se pre toga meri skriptom iz scratchpada, pokrenutom sa `node --import ./tests/unit/setup/register.js`.
- **Slike i fizika.** Test sam postavlja mere i simulira učitavanje slika; lažna slika ne dokazuje rasterizaciju. Geometrija stvarnog GLB-a može da se proveri uz simulirano učitavanje njegovih slika: `ImageBitmapLoader` za slike GLTFLoader-a i `TextureLoader` za spoljne zamene mapa kroz `materials`. Prelazak na spoljne teksture zahteva proveru oba puta; simuliranje samo prvog može ostaviti `requestModels()` bez završetka. Testovi rasporeda mogu koristiti zamenski model. Ammo se učitava preko [adaptera](../tests/unit/setup/ammo-node.js), bez provere WebGL prikaza.
- **Promena arta menja i ugovor testa.** Posle izmene modela, podataka, materijala ili komandi pronađi njegove direktne potrošače među testovima. Uskladi pripremu sesije i resursa i proveri tvrdnje prema traženom ponašanju; zastareo podatak, poput izlaza cevi, popravi u izvoru. Odloženo pokretanje testova ne odlaže njihovo održavanje.
- **Happy DOM** ne završava sve browser animacije; zamenjuje se samo ono što je na granici potrebnoj testu.

### Stranica i moduli

- **Bez DOM-a** se proveravaju čista logika i runtime; prikazi koriste [testno okruženje](../tests/unit/setup/register.js) i [DOM pomoćnike](../tests/unit/helpers/dom.js).
- **Redosled učitavanja.** Moduli koji čitaju stranicu učitavaju se tek posle `createPageElements()`; pomoćni modul testa zato ne uvozi statički module kataloga ili scene, nego ih test uvozi sa `await import` posle pripreme.
- **Dodirni ekran.** `isTouchScreen` iz [config.js](../config.js) se čita jednom, pri uvozu; test laptopa sa dodirom i mišem zato prvi uvozi [touchLaptop](../tests/unit/helpers/touchLaptop.js), a test telefona je zaseban fajl koji postavi `navigator.maxTouchPoints` pre prvog uvoza i scenu uvozi sa `await import`, kao [ostreljTouch](../tests/unit/scenes/ostrelj/ostreljTouch.test.js).
- **Element u tvrdnji.** Da elementa nema proverava se brojem (`querySelectorAll(…).length`), a ne poređenjem elementa sa `null`: kad takva tvrdnja padne, Node ispisuje ceo element sa dokumentom i test visi umesto da padne.
- **Kasni `import()`.** Na deo koji objekat sam učitava preko `import()` čeka se dok ne postoji; `await import` istog modula u testu ne garantuje redosled, jer okruženje razrešava module van glavne niti.

### Vreme, poza i slučajnost

- **Vreme** pokreće sat sesije ili aktera, ne mock browserovih tajmera. Proverava se pauza, veliki koraci, 30 i 120 FPS, reset i ponovna upotreba.
- **Poza 3D lika** meri se kako je igra crta: posle `update` modela (oružje se u šake namešta posle miksera) i `mesh.updateMatrixWorld(true)`, inače `Box3` i `getVertexPosition` čitaju početnu pozu.
- **Slučajno ponašanje**, kao vremena i tempo likova, test zadaje `Math.random` nizom koji izaziva grešku, pa bez popravke pada svaki put, ne povremeno ([ostreljGun](../tests/unit/scenes/ostrelj/ostreljGun.test.js), pozdrav na stanici).
- **Nijedan test ne sme povremeno da pada.** Uzrok nestabilnog testa traži se čitanjem koda, ne vrtenjem testa desetinama puta ni zamenom mock-a za mock-om; posle popravke fajl se pokreće jednom.

### Memorija i gašenje

- **Malo memorije.** Testovi ne crtaju cele slike nivoa niti prave velika platna, nego proveravaju ponašanje.
- **Tvrdnja poredi istinitost ili broj**, ne ceo prikaz, telo ili sliku: pri padu Node ispisuje ceo objekat sa slikama i pada sa `Array buffer allocation failed` umesto sa porukom.
- **Gašenje scene.** Test koji može da padne pre `scene.end()` gasi scenu u `t.after`, inače scena koja i dalje radi troši memoriju do kraja serije. Kad test isprazni scenu, nestaju i projektili u letu, inače pogode ono što test posle postavi.
- **Oslobađanje.** Gašenje proverava stvarne dispose događaje i život kasnih rezultata; uklonjen mesh nije oslobođen GPU resurs. Test čisti ulaz, sesije i tajmere koje napravi.
- **`todo`** beleži otvoren problem, ne dokaz ispravnosti.

## Smoke i probe

[Smoke](../tests/smoke/) proverava curenje pri smeni igara, učitavanje, ponovnu partiju i druge tokove koje traže pravi browser, ne izgled pojedinih sličica ili piksela, koji pod opterećenjem nasumično pada (vlasnik); nije prolaz kroz svaku partiju. Poznate nedostajuće teksture vodi [known-issues](../tests/smoke/known-issues.js). Kad se iz igre ukloni ili zameni oruđe, crtež ili dugme, pretražiti i `tests/smoke` po imenu fajla i selektoru, jer se smoke ne pokreće sa unit testovima.

Broj šejdera nije mera curenja: deljeni renderer ih čuva i prevodi materijal tek kad model prvi put uđe u kadar. Curenje pokazuju teksture i baferi.

[Probe](../scripts/probe.js) meri 3D nivo preko `renderer.info.render` posle jednog `render`: pozive za crtanje i trouglove, a čiji su, pokazuje razlika kad se grupa sakrije. Kasna faza igre dostiže se pozivanjem `session.update` i `update` scene u petlji, uz neranjivog igrača. Sačekati stvarnu posledicu držanog tastera, jer je softverski 3D spor; `waitForFunction` ima sinhron predikat. Git Bash adresu koja počinje sa `/` pretvara u Windows putanju, pa probu stranice pokreće `MSYS_NO_PATHCONV=1 npm run probe -- / …`. Adresa stranice sa parametrom, kao `/?at=1295#ostrelj`, otvara igru bez `window.sceneManager`, pa ga prvi `eval:` uzima sam: `import('/scenes/SceneManager.js').then(m => (window.S = m.default.instance.scene, 1))`. Katalog nema `sceneManager`, a `render` je polje primerka renderera, ne prototipa, pa se scena i renderer kataloga uzimaju kroz `import('three').then(T => (T.Scene.prototype.onBeforeRender = (r, s) => (window.R = r, window.S = s), 1))`. Kad se deo ne vidi, a crta se, stanje WebGL-a uz `drawElements` (uključeni atributi, VAO, uzorkovači) pokazuje uzrok koji materijal ne pokazuje ([ARHITEKTURA](ARHITEKTURA.md), Reset posle olupine). Ime priče u adresi kataloga ide kroz `slug`, pa „E-3” postaje `e-3`, a adresa počinje dimenzijom (`catalog/3d/automobili/willys-mb`); nepoznata adresa bez greške otvara prvu priču, pa se na snimku proverava ime u panelu. Headless Escape ne dokazuje oslobađanje pointer lock-a, a pravi touch zahteva držanje i nezavisne pokazivače, ne samo `tap`.

Tasteri u katalogu (kupola, krilca) stižu tek kad je platno u fokusu: pre tastera ide `click:#canvas-3d`, pa `ArrowLeft:2000`; bez toga se ništa ne pomera i greška se ne vidi.

Za poređenje modela drži isti položaj i zum kamere, isti izgled i istu fazu animacije. Zaustavi petlju kataloga i postavi tačno vreme klipa za svaki kadar. Uključi poglede odozgo i odozdo, kao i uobičajene poze iz igre. Za prekidač teksture prvo sačekaj da su slike učitane i da je varijacija spremna. Snimi početni kadar, kadar bez teksture i kadar po ponovnom uključenju. Proveri da je srednji kadar zaista bez teksture i da vraćeni kadar odgovara početnom.

Za potvrdu modela koji koriste katalog i igra prati uspešan odgovor za konkretan resurs. Sama putanja može da ostane ista pri zameni, pa po potrebi poredi sadržaj odgovora sa završnim fajlom. Za model koji se učitava tek posle izbora prvo izaberi odgovarajući avion ili vozilo.

`npm run unseen-pictures -- [igra...]` pokreće svaku 3D igru, posle Starta sačeka tri sekunde i ispiše slike modela koje je preuzela, a nijedan materijal u sceni ih ne prikazuje ([skript](../scripts/unseen-pictures.js)). Takva slika je original koji svaki izgled prekriva ili slika koju fajl modela imenuje, a nijedan materijal ne nosi; ona ide u `missingPictures` modela. Slike koje igra pokazuje kasnije (olupine, oštećenja) upisuju se sa razlogom u [laterPictures.json](../data/laterPictures.json). Model koji igra dodaje u scenu tek kad uđe u kadar takođe izgleda kao nalaz, pa se svaki nalaz proverava u kodu pre brisanja.

## Granice provera

- **Izgled** se proverava okom, igranjem, bez obavezne serije screenshot-ova svake teme i ekrana. Prolaz testova, offline kadar i različiti hashovi kadrova ne dokazuju prirodnu animaciju ni vlasnikovo prihvatanje; izdvojen PNG ili GIF nije dokaz igre.
- **Art:** priprema proverava dimenzije, alfu, providne razmake, sidrišta, lossless piksele i poreklo; canvas test beleži komande umesto rasterizacije.
- **UI:** DOM provere ne potvrđuju native tastaturu, fokus, fizički touch, pointer lock ni vidljivu geometriju. Vidljivost se proverava na stvarnoj kontroli; pri izmeni naplate proveriti najduži natpis, sve teme, stanja dugmeta i smanjeno kretanje.
- **Zvuk:** uspešno dekodiranje ne dokazuje čujnost: prvo potvrditi da se izvor čuje u igri, pa ocenjivati udaljenost, smer, petlju i performanse. [Kontrolisano opterećenje](../tests/fixtures/audioWorkload.js) poredi isti prizor sa zvukom i bez njega; zabeležiti uređaj, browser i keš. JS vreme ne meri native DSP, a CPU emulacija nije stvaran spor uređaj.
- **Igra:** test koji igraču obnavlja zdravlje ne dokazuje težinu nivoa.
- **Stara stranica:** kad vlasnik javi da se izmena od malopre ne vidi u igri, a kod i testovi pokazuju da radi, prvo pitati da li je stranica osvežena (Ctrl+F5), jer otvoren tab čuva ES module; kod se ne menja dok se greška ne potvrdi.

## Sačuvani dokazni izvori

Datirani dokazi svog obuhvata, ne tvrdnja da je sve danas provereno.

| Oblast | Dokaz / obuhvat |
|---|---|
| Animacije u katalogu | [Podaci](references/katalog-animacije.json) jednog pregleda; čitati rezultat po konkretnom izgledu i komandi. |
| Izvorni i pripremljeni snimci | [Izvornici](references/audio/zv06-2026-11-19.json), [pripremljeni snimci](references/audio/zv06-prepared-2026-11-19.json) i [obrada](../assets/sounds/PROCESSING.json); nisu dokaz miksa ili performansi igre. |
| Ammo merenja | [Fixture i rezultati](../tests/unit/fixtures/ammo-measurement.json), bez zaključka o GPU prikazu. |

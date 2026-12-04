# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [KONTEKST](KONTEKST.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| | **[TODO](#todo)** | | | |
| 1 | [AR-27](#ar-27) | Nova slika Panzera III, ako Dunkelgrau ne bude dovoljan | Codex, Claude | 📋 TODO |
| 2 | [AR-26](#ar-26) | Oznake na teksturama Panthera i Renaulta FT; nemački i ustanički Hotchkiss | Codex, Claude | 📋 TODO |
| 3 | [IG-47](#ig-47) | Oštrelj: posle ukrcavanja igrač brani voz za protivavionskim topom | Claude, Codex | 🔄 In progress |
| 4 | [IG-42](#ig-42) | Razraditi scenu Bihać Republic | Vlasnik, Claude | 📋 TODO |
| 5 | [IG-43](#ig-43) | Razraditi scenu Spomenici | Vlasnik, Claude | 📋 TODO |
| 6 | [IG-44](#ig-44) | Razraditi scenu physics-vehicle | Vlasnik, Claude | 📋 TODO |
| 7 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |
| 8 | [AR-31](#ar-31) | Pop Vlado precrtan po uzoru, Vladi Zečeviću | Codex, Claude | 🔄 In progress |
| 9 | [AR-32](#ar-32) | Ju 88 precrtan, oštrije slike | Codex, Claude | 📋 TODO |
| 10 | [AR-33](#ar-33) | Bar dva lica za svakog 3D vojnika | Codex, Claude | 📋 TODO |
| 11 | [AR-35](#ar-35) | Možda: maršal Tito kao varijacija SS oficira | Codex, Claude | 📋 TODO |
| 12 | [IG-50](#ig-50) | Prirodni nivoi: lica se ne ponavljaju, iste animacije ne kreću zajedno | Claude | 📋 TODO |
| 13 | [AR-36](#ar-36) | Igrač sa puškom u Crvenom krstu precrtan | Codex, Claude | 🔄 In progress |
| 14 | [IG-51](#ig-51) | Izbaciti mine iz nivoa Crveni krst | Claude | 📋 TODO |
| 15 | [IG-52](#ig-52) | Puškom uništavati reflektore u Crvenom krstu | Claude | 📋 TODO |
| 16 | [IG-53](#ig-53) | Zajednički nišan i indikator punjenja u svim FPS igrama | Claude | 📋 TODO |
| 17 | [EN-02](#en-02) | Animacije se učitavaju po potrebi, nekoliko sekundi pre upotrebe, i na sporoj vezi | Claude | 📋 TODO |
| 18 | [EN-03](#en-03) | Sve 3D scene se učitavaju brže: manji modeli i teksture, modeli i animacije po potrebi | Claude | 📋 TODO |
| | **[Mobilno testiranje](#mobilno)** | | | |
| 19 | [MO-01](#mo-01) | Naslovna: dugme animacije tek kad animacija krene, samo ikonica | Claude | 📋 TODO |
| 20 | [MO-02](#mo-02) | Poruka za okretanje: „Change your device orientation.” i dugme nazad | Claude | 📋 TODO |
| 21 | [MO-03](#mo-03) | Dugme pauze se ne vidi dok je otvoren uvodni ili prozor pauze | Claude | 📋 TODO |
| 22 | [MO-04](#mo-04) | Igre na celom ekranu telefona, naslovna ne | Claude | 📋 TODO |
| 23 | [MO-05](#mo-05) | Ustanak: kontrole ne pokrivaju minobacače | Claude | 📋 TODO |
| 24 | [MO-06](#mo-06) | Ustanak i Krupanj: krupniji prikaz na telefonu | Claude | 📋 TODO |
| 25 | [MO-07](#mo-07) | Krupanj: bunker postoji i kad je igra otvorena uspravnim telefonom | Claude | 📋 TODO |
| 26 | [MO-08](#mo-08) | Franjo Kluz: avion nije prilepljen uz vrh ekrana | Claude | 📋 TODO |
| 27 | [MO-09](#mo-09) | Kraljevo i Crveni krst: brži početak na sporoj vezi | Claude | 📋 TODO |
| 28 | [MO-10](#mo-10) | Start bez žetona kaže igraču zašto igra ne kreće | Claude | 📋 TODO |

<a id="todo"></a>
## TODO

<a id="ar-27"></a>
### AR-27 · Slika Panzera III

[Panzer III](../assets/models/tank/panzer-III-detailed/README.md) je prebojen u Dunkelgrau ([skripta za farbanje](../scripts/paint-vehicles.py)), ali su mu gusenice i dalje razmazane pruge, jer je njihov deo slike razvučen po razvijanju modela (vlasnik).

- [ ] Ako tenk i dalje izgleda slabo, nova slika od Codexa, po postojećem razvijanju modela.

<a id="ar-26"></a>
### AR-26 · Oznake na 3D vozilima

Vozila nose oznake vojske po [pravilu oznaka](ART.md#3d); GLB oklopna vozila ih već imaju.

- [ ] Codex crta oznake vojske i perioda pravo na teksturu [Panthera](../assets/models/tank/panther-a/model.fbx) (deo slike tela u `panther-atlas.webp`, mesto na delu boka koji je poseban za levu i desnu stranu, oko 70%) i [Renaulta FT](../assets/models/tank/renault-ft/README.md) ([renault-ft-base.webp](../assets/images/textures/vehicles/renault-ft-base.webp)) (vlasnik).
- [ ] Codex crta dve nove teksture [Hotchkissa H35](../assets/models/tank/hotchkiss-h35.glb), umesto francuskih oznaka (zastava i broj 40144 spreda, broj 30 na kupoli): nemačku, kakav su ga Nemci koristili u Jugoslaviji, i ustaničku, odnosno partizansku, za tenk ustanika u [Kraljevu](KONTEKST.md#siege-of-kraljevo), po [fotografijama ustaničkog tenka](references/ww2-yu/ustanicki-tenk/README.md): jednobojan, bez kamuflaže i jasnih oznaka (vlasnik). Obe idu u katalog kao izgledi tenka, a ustanička u Kraljevo.

<a id="ig-47"></a>
### IG-47 · Oštrelj: odbrana voza

[Oštrelj](../scenes/ostrelj/Main.js) je posle uvoda nivo po [razradi igre](KONTEKST.md#partisan-railway); ostaje:

- [ ] **Čeka modele** (Codex, Claude): 3D modele trupaca, panja, plota, plasta sena i štale ([LineCover](../core3d/actor/buildings/LineCover.js) ih do tada crta prostim oblicima, a štalu kao brvnaru); drveni most preko potoka u useku; vodotoranj (do tada drveni rezervoar na stubovima, `waterStation` u sceni).
- [ ] **Zvuci okruženja** (Claude)
  - Šta: u uvodu vetar kroz jele i ptice, koraci borca koji kasni po šljunku, pištaljka lokomotive na polasku (jedan dug i dva kratka), dahtanje pare koje se ubrzava s vozom, kloparanje točkova i klicanje mase uz pozdrav; u borbi, ispod pucnjave, vetar, točkovi i para.
  - Izvori: imamo [vetar](../assets/sounds/wind.mp3) i [korake po šljunku](../assets/sounds/footstep-gravel-01.mp3); ostalo Claude sam bira i preuzima kao CC0 snimke sa Wikimedia Commons i OpenGameArt, ili umanjen MP3 pregled sa Freesounda, jer original traži nalog (vlasnik); priprema i poreklo idu u [SOURCES](../assets/sounds/SOURCES.md).
  - Zamke: uvod ide pre Starta, a [AudioSession](../core/io/audio/AudioSession.js) pre Starta pušta samo neprostorne zvukove menija (`beforeStart`), pa zvuk uvoda traži izmenu zajedničkog zvuka, uz jedinični test.
- [ ] **Igrivo na dodirnom ekranu** (Claude)
  - Šta: osmisliti kako se na telefonu nišani topom, puca i prati pregrevanje, tako da prst ne zaklanja cilj i da se brzi neprijatelji sa obe strane pruge stignu (vlasnik); polazi se od dodirnih kontrola koje `startFight` već dodaje (`TouchLook`, `TriggerKeys`), proverenih na položenom telefonu ([MO-04](#mo-04), [MO-02](#mo-02)).
  - Gotovo kad: vlasnik je prihvatio predlog, a izrada je upisana kao sledeći korak.
- [ ] **Možda: puškomitraljez umesto Flakvierlinga** (Claude)
  - Šta: igrač brani voz puškomitraljezom na platformi, kao [puškomitraljezac na kuli u Jajcu 1943](https://sh.wikipedia.org/wiki/Datoteka:Puskomitraljezac_na_kuli_Jajce_1943.jpg). Njegov metak ne obara čoveka kao metak od 20 mm (60 prema 150 štete, na 100 zdravlja), a okvir mu je manji, pa je borba teža i rafal kraći; protiv aviona je slabiji. Pogled iz prvog lica sa mitraljezom postoji u [Drvaru](../scenes/drvar/WeaponView.js).
- [ ] **Možda: avion napada voz** (Claude)
  - Šta: posle stanice za vodu nemački avion iz [3D bazena](../core3d/aircraft/derived/ww2Aircraft.js), na primer Bf 109, nadleće voz jednom ili dvaput i mitraljira platforme; top ga obara rafalom ispred njega, a oboren se dimi i pada kao [Ju 52](../core/gameplay/bodies/aircraft/Transport.js). Pobeda bi tada došla posle njega, a ne pri polasku sa stanice.
  - Uzor: 2D napad u [Neretvi](../scenes/neretva/AirAttack.js); [ProjectilesModel](../core3d/actor/ProjectilesModel.js).
  - Gotovo kad: jedinični test: avion u napadu prelazi liniju pruge i puca samo u prolazu; priča: napad na nevidljivu metu.
  - Zamke: nijedan 3D avion još ne napada ciljeve na zemlji.

<a id="ig-42"></a>
### IG-42 · Scena Bihać Republic

Scena iz grupe Others na naslovnoj ([scena](../scenes/bihac/), [kontekst](KONTEKST.md#bihać-republic)); obim dorade dogovara vlasnik.

- [ ] Izabrati zadatak u oslobođenom Bihaću: pronaći Maršala, organizovati odbranu grada ili stići na zasedanje AVNOJ-a.

<a id="ig-43"></a>
### IG-43 · Scena Spomenici

Scena iz grupe Others na naslovnoj ([scena](../scenes/spomeniks/)); obim dorade dogovara vlasnik.

<a id="ig-44"></a>
### IG-44 · Scena physics-vehicle

Scena iz grupe Others na naslovnoj ([scena](../scenes/physics-vehicle/)); ime i obim dorade su otvoreni.

<a id="tz-01"></a>
### TZ-01 · Merenje težine nivoa botom

Odloženo. Bot igra nivo stotinama puta kroz logiku igre, bez pregledača, sa dve-tri taktike prosečnog igrača, i vraća kratak zbir pobeda, vremena i gubitaka; nivo koji ispadne pretežak ili prelak dobija nove vrednosti i novo merenje. Igra se pokreće kao u unit testovima, sa `Math.random` sa semenom; zajednički tok nivoa i jedan ulaz po sceni prave se tek tada, koliko botu treba. Prvi nivo je [Kraljevo](KONTEKST.md#siege-of-kraljevo); pokretanje traži odobrenje vlasnika.

- [ ] Napisati bota i taktike za Kraljevo, pa za ostale igre.
- [ ] Uvesti podešavanje tri nivoa težine za sve igre: jedan modul sa tri nivoa kao množiocima štete, preciznosti i reakcije neprijatelja i zdravlja igrača, srednji je današnja igra, sačuvan u [podešavanjima](../ui/settings.js); svaka igra ga primenjuje na svoja tri-četiri mesta ([pravilo](ARHITEKTURA.md#obrasci-pri-nadogradnji)), a izbor na ekranu traži odobren tekst. Bot meri svaki nivo posebno.

<a id="ar-31"></a>
### AR-31 · Pop Vlado po uzoru

[Pop Vlado](../assets/models/character/soldier/winston/README.md) je planinar iz igre prebojen u partizana; uzor mu je Vlado Zečević, pravoslavni sveštenik u partizanima ([fotografije](https://commons.wikimedia.org/wiki/Category:Vlado_Ze%C4%8Devi%C4%87)) (vlasnik).

- [x] Codex: nacrtano pet `-art.webp` tekstura lica, kose i brade, bluze i pantalona, ranca i ćebeta, i posebne kape sa krstom iznad petokrake, u [folderu modela](../assets/models/character/soldier/winston/); [izvori, promptovi i priprema](../assets/images/sources/partizani/pop-vlado-pixel-art/generation.json). Dodata [Pixel art varijacija u katalogu](../pages/catalog.html#3d/vojnici/partizani/pop-vlado/pixel-art), uz isti model, kostur i animacije, i zasebna varijacija [Partizanska kapa › Pop Vlado](../pages/catalog.html#3d/scenografija/predmeti/partizanska-kapa/pop-vlado) sa istom teksturom. Krst je prenet na stvarni UV prednje strane postojeće kape, a crveni pikseli petokrake ostali isti. Pročitane stvarne UV mape i popunjeni rubovi gde je crtež ostavio prazninu; pregled izbliza sa četiri strane u pregledaču nije rađen.
- [x] Codex, po nalogu vlasnika: lična kapa vezana za sam dodatak kroz izgled `pop-vlado` u [PartisanCap](../core3d/actor/derived/ww2/PartisanCap.js) i [PopVlado](../core3d/actor/derived/ww2/PopVlado.js), isti kao kod zasebnog predmeta; sačuvana oznaka dodatka pri promeni kape. [Test](../tests/unit/wornGear.test.js) istog arta na liku i predmetu, podešavanja i ponovnog stavljanja prošao je u pripremi komita, zajedno sa [navigacijom kataloga](../tests/unit/catalogNavigation.test.js): 29/29.
- [ ] Claude: u [PopVlado.js](../core3d/actor/derived/ww2/PopVlado.js) povezati iste teksture tela kao u Pixel art izgledu [kataloga](../catalog/stories/characters3d.js): `mat_0-winston_backpack.jpg` → `winston/maslinasta-bluza-0-art.webp`, `mat_2-winston_face.jpg` → `winston/winston-face-art.webp`, `mat_3-winston_body.jpg` → `winston/maslinasta-bluza-3-art.webp`, `mat_5-winston_hair.jpg` → `winston/winston-hair-art.webp`, sa oštrim pikselima i bojom same mape. Lična kapa je već povezana kroz dodatak; zadržati njen oblik i položaj, oči, zube, geometriju, kostur i animacije. Proveriti lice, bradu, kapu i položaj oznaka, kragnu, džepove i šavove izbliza sa četiri strane i u pokretu, promenu izgleda i povratak izvornog prikaza, po [dozvolama](DOCS.md).

<a id="ar-32"></a>
### AR-32 · Ju 88 precrtan

[Ju 88](../assets/models/aircraft/junkers-ju-88/README.md) ima najređe slike u katalogu: oko 35 piksela po metru, prema 60–90 kod ostalih aviona sa crtanim slikama, jer su mu ugrađene slike smanjene na 512 px.

- [ ] Codex precrtava slike oštrije, po postojećem razvijanju modela, u bojama Luftwaffe za period (vlasnik).
- [ ] Nove slike ugraditi u model i proveriti izbliza sa četiri strane.

<a id="ar-33"></a>
### AR-33 · Lica 3D vojnika

Svaki 3D vojnik treba da ima bar dva lica, kao nemački strelac ([lica](../core3d/actor/derived/ww2/GermanSoldier.js)) (vlasnik).

- [ ] Naći 3D vojnike koji imaju samo jedno lice.
- [ ] Codex crta drugo lice za svakog od njih, preko postojeće slike.
- [ ] Lica uvesti kao izbor za nivoe i katalog i proveriti izbliza.

<a id="ar-35"></a>
### AR-35 · Maršal Tito

Maršal Tito kao varijacija 3D modela SS oficira, prebojenog u Titovu uniformu, na primer za zadatak u Bihaću iz [IG-42](#ig-42).

- [ ] Codex crta Titovu uniformu i lice preko slike SS oficira.
- [ ] Varijacija uvedena u katalog i proverena izbliza.

<a id="ig-50"></a>
### IG-50 · Prirodni nivoi

U nivou se nijedno lice ne ponavlja, a likovi ne izvode iste pokrete u isto vreme; ako koriste iste pokrete, ne počinju ih zajedno.

- [ ] Pravilo o licima upisati u [ART](ART.md#3d); pravilo o pokretima već stoji u [ARHITEKTURI](ARHITEKTURA.md#standardna-stanja-aktera).
- [ ] Svaki nivo proveriti: gde lica nema dovoljno, upisati u TODO potrebne varijacije (uz [AR-33](#ar-33)).
- [ ] Iste animacije likova pokretati u različitim trenucima, svojim tempom i trajanjem, na zajedničkom mestu za sve igre, po uzoru na pozdrav u Oštrelju ([ARHITEKTURA](ARHITEKTURA.md#standardna-stanja-aktera)).

<a id="ar-36"></a>
### AR-36 · Igrač sa puškom u Crvenom krstu

Precrtava se gotov kadar ruku i puške [savo.png](../assets/images/ui/savo.png), koji [Crveni krst](../scenes/crveni-krst/Main.js) prikazuje preko ekrana kroz [FPSRenderer](../core3d/actor/FPSRenderer.js). Zamena tog kadra ne traži precrtavanje UV tekstura 3D tela.

- [x] Codex: novi [kadar ruku i puške](../assets/images/ui/savo.png), 576 × 280 px, providna pozadina, postavljen na postojeću putanju igre. Po nalogu vlasnika zadržana je samo završna slika; stvarni prompt, poreklo i hash ostaju u [metapodacima](../assets/images/sources/partizani/first-person-rifle/generation.json).
- [x] Codex, po nalogu vlasnika: [FPSRenderer](../core3d/actor/FPSRenderer.js) drži pušku malo ispod slobodnog nišana; iz geometrijski poravnatog položaja pomera je ulevo za četvrtinu bočnog odstupanja prednjeg nišana radi prirodnijeg utiska. Veličina prati visinu prozora, sa rukavom preko donje ivice. Dodat [test poravnanja](../tests/unit/fpsRenderer.test.js) za računar, položeni i uspravni telefon, veliki ekran, mirovanje i kretanje; test nije pokrenut prema [dozvolama](DOCS.md).
- [ ] Claude: prvo razrešiti prijavljeni prekid učitavanja `TypeError: ColorManagement.colorSpaceToWorking is not a function` u [MTLLoader-u](../libs/three/examples/jsm/loaders/MTLLoader.js), pri kreiranju OBJ materijala kroz [loadObj](../core3d/loaders.js). Trenutni [Three core](../libs/three/build/three.core.min.js) r180 sadrži tu funkciju; direktni HTTP zahtevi na portu 8080 vraćaju core, modul i MTLLoader sa očekivanim sadržajem. Keširana starija verzija u pregledaču je pretpostavka, ne potvrđen uzrok: proveriti verziju i `ColorManagement` stvarno učitane sesije, import mapu [početne stranice](../index.html) i keš pre izmene biblioteke. Potvrditi da se OBJ/MTL model učitava i da Crveni krst stiže do prikaza novog kadra; izvršne provere po [dozvolama](DOCS.md).
- [ ] Claude: proveriti novi kadar u [Crvenom krstu](../scenes/crveni-krst/Main.js) i [Rajlovcu](../scenes/rajlovac/Main.js): položaj i providne ivice na telefonu i računaru, nišan, postojeće kretanje i paljbu, kao i skrivanje pri izboru drugog oružja; omogućiti pregled stvarnog kadra u katalogu. Pregledač i testovi nisu pokretani; slediti [dozvole za provere](DOCS.md).

<a id="ig-51"></a>
### IG-51 · Crveni krst bez mina

- [ ] Claude: izbaciti mine iz [nivoa Crveni krst](../scenes/crveni-krst/Main.js) i proveriti da se nivo igra bez njih; ostale nivoe ne menjati.

<a id="ig-52"></a>
### IG-52 · Uništivi reflektori

- [ ] Claude: omogućiti da igrač puškom uništi reflektore u [Crvenom krstu](../scenes/crveni-krst/Main.js), postavljene kroz [CampEnvironment](../scenes/crveni-krst/CampEnvironment.js). Proveriti da pogođeni reflektor trajno prestane da svetli, a ostali nastave da rade.

<a id="ig-53"></a>
### IG-53 · Standardni FPS nišan i punjenje

- [ ] Claude: u [Crvenom krstu](../scenes/crveni-krst/Main.js) i svim ostalim FPS igrama uvesti isti standardni nišan sa indikatorom stvarnog punjenja/spremnosti oružja, kroz zajedničke [FirstPersonView](../core3d/actor/characters/FirstPersonView.js) i [FPSRenderer](../core3d/actor/FPSRenderer.js). Proveriti u svakoj FPS igri da nišan ostaje u centru i da indikator prati punjenje korišćenog oružja.
- [ ] Možda ponovo iskoristiti postojeće rešenje iz [Drvara](../scenes/drvar/Main.js), koje prosleđuje `firearm.readiness` zajedničkom prikazu.

<a id="en-02"></a>
### EN-02 · Animacije po potrebi

Animacije lika se sada učitavaju zajedno sa njegovim modelom ([withClips](../core3d/actor/characters/withClips.js), [models](../core3d/assets/models.js)), pa nivo na početku čeka i one koje pušta tek kasnije ili nikad, a liku u igri ne može da se doda nova (vlasnik).

- [ ] Claude: dinamičko učitavanje dodatne animacije: jedan pokret se učitava sam, bez modela, jednom za celu stranicu, i dodaje se likovima koji su već u igri; dok ne stigne, lik nastavlja ono što radi, a neuspelo učitavanje se pokušava ponovo, ne ruši nivo. Zajednički kod dobija unit test.
- [ ] Claude: nivoi na početku učitavaju samo animacije potrebne od prvog kadra, a ostale po potrebi, ne tek kad treba da se puste, nego nekoliko sekundi ranije, kada nivo zna da dolaze (na primer kad se zaseda ili prepreka pojavi na vidiku). Rok se računa za sporu vezu, pa se animacija traži dovoljno rano da stigne i tada (vlasnik).

<a id="en-03"></a>
### EN-03 · Brže učitavanje 3D scena

Sve 3D scene se predugo učitavaju, a na sporoj vezi igrač odustaje pre Starta (vlasnik). Konkretni slučajevi su Kraljevo i Crveni krst ([MO-09](#mo-09)); animacije po potrebi vodi [EN-02](#en-02).

- [ ] Claude: izmeriti, po sceni, šta se učitava pre Starta (bajtovi i vreme po modelu, teksturi, animaciji i zvuku) na usporenoj vezi, i iz toga napraviti spisak najvećih troškova; merenje ostaje ponovljivo, da se vidi dobitak svake mere.
- [ ] Claude: smanjiti modele i teksture: manje rezolucije tekstura po veličini na ekranu, uklanjanje nekorišćenih delova, manje trouglova gde se ne vidi razlika; izgled prihvaćenog arta ostaje isti ([ART](ART.md)).
- [ ] Claude: dinamičko učitavanje modela u scenu: pre Starta samo ono što se vidi u prvom kadru, ostalo u igri pre nego što uđe u vidno polje, sa prostim zamenskim oblikom dok ne stigne; neuspelo učitavanje se pokušava ponovo, ne ruši nivo. Zajednički kod dobija unit test.
- [ ] Claude: dinamičko učitavanje animacija u sam model, po [EN-02](#en-02).
- [ ] Claude: istražiti ostale tehnike i za svaku proceniti dobitak prema ceni za ovaj projekt bez build koraka: na primer sažimanje geometrije (Draco, meshopt), sažete GPU teksture (KTX2/Basis), FBX u GLB, nivoe detalja (LOD), deljenje i keširanje istih modela i tekstura, keš pregledača i service worker za ponovne posete, učitavanje u pozadini dok je otvoren uvodni prozor. Predlog sa izmerenim dobicima ide vlasniku pre izrade.
- [ ] Gotovo kad: merenje pokazuje kraće čekanje do Starta u svakoj 3D sceni sa naslovne, a scene i dalje izgledaju isto.

<a id="mobilno"></a>
## Mobilno testiranje

Nalazi vlasnika sa telefona, posle igranja sa naslovne. Zajednički kod (`core/`, `ui/`) dobija unit test, a ispravljen kvar test koji bez ispravke pada. Za proveru na položenom telefonu postoji `npm run mobile-check -- <igra>` ([TESTING](TESTING.md)), uz odobrenje vlasnika jer otvara pregledač.

<a id="mo-01"></a>
### MO-01 · Dugme animacije na naslovnoj

Dugme „Pause animation” se pojavi pre nego što animacija krene, a na telefonu zaklanja velik deo nje (vlasnik). [Preview.js](../scenes/german-advance/Preview.js) ga prikazuje odmah pri pokretanju, pre učitavanja `BattleView`.

- [ ] Claude: dugme se prikazuje tek kad se platno prvi put iscrta (uz `canvas.hidden = false`), a ostaje skriveno ako učitavanje ne uspe.
- [ ] Claude: umesto teksta samo ikonica pauze, odnosno puštanja, iz zajedničkih ikonica igara, sa `aria-label` „Pause animation” ili „Play animation”; stil `.battle-preview > button` u [arcade.css](../ui/arcade.css) svesti na malo kvadratno dugme u uglu.
- [ ] Gotovo kad: test u [battlePreview.test.js](../tests/unit/battlePreview.test.js) pokazuje da je dugme skriveno dok se pregled učitava i vidljivo posle prvog crtanja.

<a id="mo-02"></a>
### MO-02 · Poruka za okretanje ekrana

- [ ] Claude: tekst `turnPhone` u [ui/texts.js](../ui/texts.js) postaje „Change your device orientation.” (vlasnik).
- [ ] Claude: `askForLandscape` u [UI.js](../ui/UI.js) uz poruku dodaje dugme nazad na naslovnu, isto kao „Main menu” u prozorima igre (`mainMenuButton`), da igrač ne mora da okreće telefon samo da bi izašao (vlasnik).
- [ ] Gotovo kad: test u [UI.test.js](../tests/unit/UI.test.js): poruka ima dugme koje vodi na naslovnu i uklanja se sa igrom.

<a id="mo-03"></a>
### MO-03 · Dugme pauze uz otvoren prozor

Dugme pauze se vidi i dok je otvoren uvodni prozor ili prozor pauze, iako je igra tada pauzirana (vlasnik). [UI.js](../ui/UI.js) ga sakriva atributom `hidden` u `showScreen`, ali `.pause-button` u [style.css](../ui/style.css) ima `display: flex`, koji poništava skrivanje; to je verovatan uzrok, potvrditi pre ispravke.

- [ ] Claude: `.pause-button[hidden] { display: none }` u [style.css](../ui/style.css), i proveriti ostala dugmad istog fajla koja imaju `display` a skrivaju se sa `hidden`.
- [ ] Gotovo kad: test koji bez ispravke pada: dok je prikazan prozor `start` ili `pause`, dugme pauze se ne vidi.

<a id="mo-04"></a>
### MO-04 · Ceo ekran za igre

Telefoni su mali, pa igra treba da zauzme ceo ekran, podrazumevano za igre, ne za naslovnu (vlasnik).

- [ ] Claude: na dodirnom ekranu, Start traži `requestFullscreen` odmah u obradi dodira, pre prvog `await` u `play` ([Scene.js](../core/Scene.js)), jer pregledač dozvoljava ceo ekran samo kao neposredan odgovor na dodir; povratak na naslovnu izlazi iz celog ekrana.
- [ ] Claude: kad je ceo ekran odobren, `screen.orientation.lock` drži telefon položenim (Android), pa se poruka za okretanje retko vidi.
- [ ] Claude: gde ceo ekran ne postoji (iPhone Safari ga ne daje stranici), igra radi kao danas, bez greške i bez dugmeta koje ne radi.
- [ ] Gotovo kad: unit test: Start na dodirnom ekranu traži ceo ekran jednom, izlazak iz igre ga napušta, a odbijen zahtev ne zaustavlja igru.

<a id="mo-05"></a>
### MO-05 · Ustanak: kontrole preko minobacača

Na telefonu je [Ustanak](../scenes/uprising/Main.js) neigriv, jer dodirne kontrole stoje preko minobacača (vlasnik).

- [ ] Claude: snimkom položenog telefona (844 × 390, `npm run mobile-check -- uprising`) utvrditi koje se kontrole i koji minobacač preklapaju.
- [ ] Claude: pomeriti minobacače ili kontrole tako da obe posade i njihove granate ostaju vidljive i van kontrola na svakom položenom telefonu; rešenje ostaje u Ustanku, osim ako je raspored kontrola zajednički.
- [ ] Gotovo kad: `mobile-check` za Ustanak ne prijavljuje preklapanje kontrola sa minobacačima.

<a id="mo-06"></a>
### MO-06 · Ustanak i Krupanj: krupniji prikaz

Na telefonu je sve sitno: granata u [Ustanku](../scenes/uprising/Main.js) se jedva vidi, a [Krupanj](../scenes/krupanj/Main.js) se ne može igrati (vlasnik). Obe igre crtaju stalnih 40 piksela po metru (`pxPerMeter`), bez obzira na veličinu ekrana.

- [ ] Claude: predložiti vlasniku jedno pravilo uvećanja za male ekrane (na primer razmera po visini ekrana, sa donjom granicom), jer zajedničku razmeru 2D igara drži [katalog](../catalog/scales.js); posle odobrenja primeniti ga u obe igre.
- [ ] Claude: u Krupnju veličinu polja (`fieldSize`) i broj prepreka prilagoditi uvećanju, da igrač i bunker i dalje stanu na ekran.
- [ ] Gotovo kad: na snimku 844 × 390 granata i vojnik su bar dvostruko veći nego danas, a cela igra staje na ekran.

<a id="mo-07"></a>
### MO-07 · Krupanj bez bunkera

Igra izabrana sa naslovne na uspravnom telefonu traži okretanje; posle okretanja i Starta bunkera nema (vlasnik). [Krupanj](../scenes/krupanj/Main.js) raspoređuje igrača, bunker i mine po `viewport.width` i `viewport.height` pri pokretanju, dakle po uspravnom ekranu, pa bunker posle okretanja ostaje van vidnog polja; verovatan uzrok, potvrditi.

- [ ] Claude: raspored polja ne zavisi od orijentacije pri pokretanju: računa se po položenom ekranu (duža strana kao širina) ili tek na Start.
- [ ] Claude: proveriti ostale 2D igre sa naslovne koje pri pokretanju čitaju veličinu ekrana.
- [ ] Gotovo kad: test koji bez ispravke pada: igra pokrenuta na uspravnom ekranu, pa okrenuta, ima bunker u vidnom polju.

<a id="mo-08"></a>
### MO-08 · Franjo Kluz: avion uz vrh ekrana

Na telefonu je avion u [Franji Kluzu](../scenes/franjo-kluz/Main.js) prilepljen uz vrh ekrana i igra je neigriva (vlasnik).

- [ ] Claude: snimkom položenog telefona utvrditi zašto avion stoji uz vrh: granica leta, razmera ili položaj po visini ekrana.
- [ ] Claude: avion počinje i leti u sredini visine ekrana, sa dovoljno prostora iznad i ispod na niskom položenom ekranu.
- [ ] Gotovo kad: test ili snimak 844 × 390: avion na početku stoji u srednjoj trećini visine, a kontrole ga ne zaklanjaju.

<a id="mo-09"></a>
### MO-09 · Brži početak na sporoj vezi

[Kraljevo](../scenes/kraljevo/Main.js) i [Crveni krst](../scenes/crveni-krst/Main.js) se predugo učitavaju na sporoj vezi, pa igrač odustaje; udaljeni objekti treba da se učitavaju u igri, kako ulaze u vidno polje (vlasnik).

- [ ] Claude: izmeriti šta se u obe igre učitava pre Starta (bajtovi po modelu, teksturi i animaciji) na usporenoj vezi, i odrediti šta je potrebno od prvog kadra.
- [ ] Claude: pre Starta učitati samo blisko okruženje i likove prvog kadra; udaljene zgrade i objekte učitavati u igri pre nego što uđu u vidno polje, sa prostim zamenskim oblikom dok ne stignu. Animacije idu po istom pravilu kroz [EN-02](#en-02).
- [ ] Gotovo kad: merenje pokazuje koliko je bajtova manje pre Starta u svakoj igri, a igra se igra dok ostatak stiže.

<a id="mo-10"></a>
### MO-10 · Start bez žetona ćuti

U [Jablanici](../scenes/jablanica/Main.js) i [Crvenom krstu](../scenes/crveni-krst/Main.js) Start nije pokrenuo igru; u Jablanici su žetoni bili potrošeni, ali igraču to nije bilo očigledno (vlasnik). `play` u [Scene.js](../core/Scene.js) tada samo izlazi (`if (!receipt) return`), bez poruke.

- [ ] Claude: kad žetona nema, start prozor kaže zašto i kada stižu novi (`showStartNotice`, tekst u [ui/texts.js](../ui/texts.js)), a Start je vidno označen kao nedostupan.
- [ ] Claude: proveriti da li je i u Crvenom krstu uzrok bio nestanak žetona.
- [ ] Gotovo kad: test koji bez ispravke pada: Start bez žetona prikazuje poruku i ne pokreće igru.

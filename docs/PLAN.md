# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [KONTEKST](KONTEKST.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| | **[TODO](#todo)** | | | |
| 1 | [AR-26](#ar-26) | Ustanički Hotchkiss u Kraljevu i provera oznaka tenkova | Claude | 📋 TODO |
| 2 | [IG-47](#ig-47) | Oštrelj: posle ukrcavanja igrač brani voz za protivavionskim topom | Claude, Codex | 🔄 In progress |
| 3 | [IG-42](#ig-42) | Razraditi scenu Bihać Republic | Vlasnik, Claude | 📋 TODO |
| 4 | [IG-43](#ig-43) | Razraditi scenu Spomenici | Vlasnik, Claude | 📋 TODO |
| 5 | [IG-44](#ig-44) | Razraditi scenu physics-vehicle | Vlasnik, Claude | 📋 TODO |
| 6 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |
| 7 | [AR-31](#ar-31) | Pop Vlado precrtan po uzoru, Vladi Zečeviću | Vlasnik | 🔄 In progress |
| 8 | [AR-33](#ar-33) | Bar dva lica za svakog 3D vojnika | Codex, Claude | 📋 TODO |
| 9 | [AR-35](#ar-35) | Možda: maršal Tito kao varijacija SS oficira | Codex, Claude | 📋 TODO |
| 10 | [IG-50](#ig-50) | Prirodni nivoi: lica se ne ponavljaju, iste animacije ne kreću zajedno | Claude | 🔄 In progress |
| 11 | [AR-36](#ar-36) | Preostale provere novog FPS kadra | Claude | 📋 TODO |
| 12 | [AR-37](#ar-37) | Nova nemačka varijacija Panharda 178 po sačuvanim uzorima | Codex, Claude | 📋 TODO |
| 13 | [EN-02](#en-02) | Animacije se učitavaju po potrebi, nekoliko sekundi pre upotrebe, i na sporoj vezi | Claude | 📋 TODO |
| 14 | [EN-03](#en-03) | Sve 3D scene se učitavaju brže: manji modeli i teksture, modeli i animacije po potrebi | Claude | 📋 TODO |
| | **[Mobilno testiranje](#mobilno)** | | | |
| 15 | [MO-05](#mo-05) | Ustanak: kontrole ne pokrivaju minobacače | Claude | 📋 TODO |
| 16 | [MO-06](#mo-06) | Ustanak i Krupanj: krupniji prikaz na telefonu | Claude | 📋 TODO |
| 17 | [MO-09](#mo-09) | Kraljevo i Crveni krst: brži početak na sporoj vezi | Claude | 📋 TODO |
| 18 | [MO-10](#mo-10) | Start bez žetona kaže igraču zašto igra ne kreće | Claude | 📋 TODO |

<a id="todo"></a>
## TODO

<a id="ar-26"></a>
### AR-26 · Oznake na 3D vozilima

- [ ] Claude povezuje [ustanički izgled](../assets/models/tank/hotchkiss-h35/README.md) sa [Kraljevom](../scenes/kraljevo/Main.js): u [opisu tenka](../core3d/actor/derived/Hotchkiss.js) koristi `tank/hotchkiss-h35/ustanicki-dunkelgrau.glb`, koji nasleđuje i [fizički tenk](../core3d/physics/Tank.js). Sačuvati razmeru, centriranje, nišanjenje, `gun`/`muzzle`, pokret gusenica i zvuk; proveriti učitavanje svih relativnih WebP mapa. Geometrija i UV podaci varijanti jednaki su izvorniku.
- [ ] Claude proverava tri izgleda u [kataloškoj registraciji](../catalog/stories/characters3d.js): Ustanički, Nemački i Francuski. Prebacivanje mora vratiti odgovarajuće teksture, zadržati isti model, kadriranje i postojeće komande. Nemački i ustanički dele potpuno isti jednobojni Dunkelgrau RAL 7021 oklop, bez maskirnih šara; nemački nosi krstove, a ustanički petokraku na jednom i srpsku trobojku (crveno, plavo, belo), bez grba, na drugom boku, po zahtevu vlasnika. Pregledati spreda, oba boka i pozadi, pri uobičajenoj veličini i izbliza, uključujući UV šavove, pokret topa i gusenica; zatim Pogođen, aktivno uništenje i Olupinu, po [pravilima kataloga](KATALOG.md#obavezne-faze-unistenja). Browser i testovi nisu pokretani; pratiti [dozvole za provere](DOCS.md).
- [ ] Claude proverava bočne oznake [Panthera](../assets/models/tank/panther-a/README.md) i [Renaulta FT](../assets/models/tank/renault-ft/README.md) u katalogu, kao i FT u Rajlovcu: bez razvlačenja, preslikavanja na gusenice i nestajanja ispod završnog oklopa. Renaultova oznaka je na vidljivom `renault-ft-plates.webp`, jer postojeći sloj prekriva osnovu i osnovni UV prostor se ponavlja; posle ponovnog generisanja atlasa vratiti sačuvani sloj oznake. Proveriti i stanja oštećenja, bez menjanja istorijskih ograničenja iz [izvora](references/ww2-yu/oznake-tenkova/README.md).

<a id="ig-47"></a>
### IG-47 · Oštrelj: odbrana voza

[Oštrelj](../scenes/ostrelj/Main.js) je posle uvoda nivo po [razradi igre](KONTEKST.md#partisan-railway); ostaje:

- [ ] **Čeka modele** (Codex, Claude): 3D modele trupaca, panja, plota, plasta sena i štale ([LineCover](../core3d/actor/buildings/LineCover.js) ih do tada crta prostim oblicima, a štalu kao brvnaru); drveni most preko potoka u useku; vodotoranj (do tada drveni rezervoar na stubovima, `waterStation` u sceni).
- [ ] **Zvuci okruženja** (Claude)
  - Šta: u uvodu vetar kroz jele i ptice, koraci borca koji kasni po šljunku, pištaljka lokomotive na polasku (jedan dug i dva kratka), dahtanje pare koje se ubrzava s vozom, kloparanje točkova i klicanje mase uz pozdrav; u borbi, ispod pucnjave, vetar, točkovi i para.
  - Izvori: imamo [vetar](../assets/sounds/wind.mp3) i [korake po šljunku](../assets/sounds/footstep-gravel-01.mp3); ostalo Claude sam bira i preuzima kao CC0 snimke sa Wikimedia Commons i OpenGameArt, ili umanjen MP3 pregled sa Freesounda, jer original traži nalog (vlasnik); priprema i poreklo idu u [SOURCES](../assets/sounds/SOURCES.md).
  - Zamke: uvod ide pre Starta, a [AudioSession](../core/io/audio/AudioSession.js) pre Starta pušta samo neprostorne zvukove menija (`beforeStart`), pa zvuk uvoda traži izmenu zajedničkog zvuka, uz jedinični test.
- [ ] **Igrivo na dodirnom ekranu** (Claude)
  - Šta: osmisliti kako se na telefonu nišani topom, puca i prati pregrevanje, tako da prst ne zaklanja cilj i da se brzi neprijatelji sa obe strane pruge stignu (vlasnik); polazi se od dodirnih kontrola koje `startFight` već dodaje (`TouchLook`, `TriggerKeys`), proverenih na položenom telefonu, na celom ekranu.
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

[Pop Vlado](../assets/models/character/soldier/winston/README.md) je planinar iz igre prebojen u partizana; uzor mu je Vlado Zečević, pravoslavni sveštenik u partizanima ([fotografije](https://commons.wikimedia.org/wiki/Category:Vlado_Ze%C4%8Devi%C4%87)) (vlasnik). Igra ga prikazuje u pixel art teksturama ([PopVlado.js](../core3d/actor/derived/ww2/PopVlado.js)), sa ličnom kapom; prebojen planinar ostaje izgled u [katalogu](../catalog/stories/characters3d.js).

- [ ] Vlasnik: izbliza sa četiri strane i u pokretu proveriti lice, bradu, kapu i položaj oznaka, kragnu, džepove i šavove, i promenu izgleda u katalogu.

<a id="ar-33"></a>
### AR-33 · Lica 3D vojnika

Svaki 3D vojnik treba da ima bar dva lica, kao nemački strelac ([lica](../core3d/actor/derived/ww2/GermanSoldier.js)) (vlasnik). Samo jedno lice imaju četnik i četnik sa šubarom, sovjetski partizan, partizan (i nišandžija i lowpoly), izgledi `strelac`, `smedji`, `mitraljezac` i `snezna` iz [partisanLooks](../core3d/actor/derived/ww2/partisanLooks.js), nemački vojnik, SS vojnik, nacistički oficir i agent, bacač plamena i nemački lowpoly. Mitraljezac ([ssGunnerLook](../core3d/actor/derived/ww2/ssGunnerLook.js)) ima dva lica, ali igre uvek prikazuju drugo; Koča i radnik imaju još lica samo u katalogu.

- [ ] Codex crta drugo lice za svakog od njih, preko postojeće slike; prvo za one kojih nivo ima najviše ([IG-50](#ig-50)): četnik, nemački vojnik i stražari Crvenog krsta i Rajlovca.
- [ ] Lica uvesti kao izbor za nivoe i katalog i proveriti izbliza.

<a id="ar-35"></a>
### AR-35 · Maršal Tito

Maršal Tito kao varijacija 3D modela SS oficira, prebojenog u Titovu uniformu, na primer za zadatak u Bihaću iz [IG-42](#ig-42).

[Sačuvani uzori](references/ww2-yu/tito/README.md): ratni snimak sa Visa u junu 1944, krupniji prikaz lica i šapke iz DEPO priloga i muzejska uniforma modela 1944. Pre primene u ranijem periodu razjasniti godinu prikaza; odvojiti ratni izgled od muzejskih boja i izloženih odlikovanja.

- [ ] Codex crta Titovu uniformu i lice preko slike SS oficira.
- [ ] Varijacija uvedena u katalog i proverena izbliza.

<a id="ig-50"></a>
### IG-50 · Prirodni nivoi

U nivou se nijedno lice ne ponavlja ([ART](ART.md#3d)), a likovi ne izvode iste pokrete u isto vreme ([ARHITEKTURA](ARHITEKTURA.md#standardna-stanja-aktera)). Različita lica sada dodeljuju samo Oštrelj (nemačkim strelcima) i Jablanica (Italijanima).

- [ ] Claude: kako [AR-33](#ar-33) daje lica, dodeliti različita lica gde se ponavljaju: Drvar (branioci dvorišta i kolona; padobrancima se lica samo smenjuju, jer se vide izdaleka), Oštrelj (18 nemačkih strelaca na četiri kombinacije, 20 četnika, osam boraca na dva lica), Crveni krst i Rajlovac (po deset stražara nasumično od četiri–pet modela), Kraljevo (25 nemačkih strelaca istog modela, po dva četnika), Bihać (sedam nasumičnih od četiri partizana) i Jablanica (partizani; dvaput lice sa brkovima).

<a id="ar-36"></a>
### AR-36 · Preostale provere FPS kadra

- [ ] Claude: pokrenuti [test poravnanja](../tests/unit/fpsRenderer.test.js) i proveriti novi kadar u [Crvenom krstu](../scenes/crveni-krst/Main.js) i [Rajlovcu](../scenes/rajlovac/Main.js): položaj i providne ivice na telefonu i računaru, nišan, kretanje, paljbu i skrivanje pri izboru drugog oružja; po [dozvolama za provere](DOCS.md).

<a id="ar-37"></a>
### AR-37 · Nemački Panhard 178

- [ ] Codex: nacrtati novu nemačku varijaciju [postojećeg modela](../assets/models/vehicle/armored-car/panhard-178/README.md) po [sačuvanoj fotografiji i galeriji ICM 35374](references/ww2-yu/panhard-178/README.md), uz očuvan postojeći izgled. Novi crtež praviti na čistom UV šablonu, bez prenošenja stare francuske šare; periodsku boju uzeti iz projektne baze, a krstove poravnati prema izabranom uzoru. Ne pripisivati nepotvrđenu jedinicu, mesto ili broj; geometriju ne menjati. Sačuvati poreklo i dodati izgled u postojeću stavku kataloga.
- [ ] Claude: ako nova varijacija traži dopunu logike izbora u [katalogu vozila](../catalog/stories/vehicles3d.js) ili [bazenu](../core3d/actor/derived/ww2Vehicles.js), povezati novi art bez promene postojećeg izgleda. Proveriti promenu varijacije, povratak prethodnog prikaza, oznake i UV šavove iz više uglova, pokretne delove i faze oštećenja, po postojećim dozvolama za provere.

<a id="en-02"></a>
### EN-02 · Animacije po potrebi

Animacije lika se sada učitavaju zajedno sa njegovim modelom ([withClips](../core3d/actor/characters/withClips.js), [models](../core3d/assets/models.js)), pa nivo na početku čeka i one koje pušta tek kasnije ili nikad (vlasnik). Pokret se već može učitati sam i dodati likovima u igri ([ARHITEKTURA](ARHITEKTURA.md#standardna-stanja-aktera)).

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

<a id="mo-05"></a>
### MO-05 · Ustanak: kontrole preko minobacača

Na telefonu je [Ustanak](../scenes/uprising/Main.js) neigriv, jer dodirne kontrole stoje preko minobacača (vlasnik).

- [ ] Claude: snimkom položenog telefona (844 × 390, `npm run mobile-check -- uprising`) utvrditi koje se kontrole i koji minobacač preklapaju.
- [ ] Claude: pomeriti minobacače ili kontrole tako da obe posade i njihove granate ostaju vidljive i van kontrola na svakom položenom telefonu; rešenje ostaje u Ustanku, osim ako je raspored kontrola zajednički.
- [ ] Gotovo kad: `mobile-check` za Ustanak ne prijavljuje preklapanje kontrola sa minobacačima.

<a id="mo-06"></a>
### MO-06 · Ustanak i Krupanj: krupniji prikaz

Na telefonu [Ustanak](../scenes/uprising/Main.js) i [Krupanj](../scenes/krupanj/Main.js) prikazuju pola širine sveta (960 px), pa je sve dvostruko krupnije nego kad bi stao ceo kadar računara.

- [ ] Claude: na snimku 844 × 390 (`npm run mobile-check`) proveriti da se granata i vojnik jasno vide i da kontrole ne zaklanjaju igru, po [dozvolama](DOCS.md).

<a id="mo-09"></a>
### MO-09 · Brži početak na sporoj vezi

[Kraljevo](../scenes/kraljevo/Main.js) i [Crveni krst](../scenes/crveni-krst/Main.js) se predugo učitavaju na sporoj vezi, pa igrač odustaje; udaljeni objekti treba da se učitavaju u igri, kako ulaze u vidno polje (vlasnik).

- [ ] Claude: izmeriti šta se u obe igre učitava pre Starta (bajtovi po modelu, teksturi i animaciji) na usporenoj vezi, i odrediti šta je potrebno od prvog kadra.
- [ ] Claude: pre Starta učitati samo blisko okruženje i likove prvog kadra; udaljene zgrade i objekte učitavati u igri pre nego što uđu u vidno polje, sa prostim zamenskim oblikom dok ne stignu. Animacije idu po istom pravilu kroz [EN-02](#en-02).
- [ ] Gotovo kad: merenje pokazuje koliko je bajtova manje pre Starta u svakoj igri, a igra se igra dok ostatak stiže.

<a id="mo-10"></a>
### MO-10 · Start bez žetona ćuti

U [Jablanici](../scenes/jablanica/Main.js) i [Crvenom krstu](../scenes/crveni-krst/Main.js) Start nije pokrenuo igru; u Jablanici su žetoni bili potrošeni (vlasnik). Start prozor sada kaže kad žetona nema i kada stižu novi.

- [ ] Claude: u pregledaču proveriti da li je i Crveni krst stao zbog žetona, po [dozvolama](DOCS.md).

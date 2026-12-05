# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [KONTEKST](KONTEKST.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| | **[TODO](#todo)** | | | |
| 1 | [IG-47](#ig-47) | Oštrelj: posle ukrcavanja igrač brani voz za protivavionskim topom | Claude, Codex | 🔄 In progress |
| 2 | [IG-42](#ig-42) | Razraditi scenu Bihać Republic | Vlasnik, Claude | 📋 TODO |
| 3 | [IG-43](#ig-43) | Spomenici kao virtuelni muzej na otvorenom: raspored, novi spomenici, kretanje i pasoš posetioca | Vlasnik, Claude | 📋 TODO |
| 4 | [IG-44](#ig-44) | Razraditi scenu physics-vehicle | Vlasnik, Claude | 📋 TODO |
| 5 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |
| 6 | [AR-31](#ar-31) | Pop Vlado precrtan po uzoru, Vladi Zečeviću | Vlasnik | 🔄 In progress |
| 7 | [AR-33](#ar-33) | Povezati gotova lica sa igrama i proveriti izbor | Claude | 🔄 In progress |
| 8 | [AR-35](#ar-35) | Maršal Tito: oslonac stopala i godina primene | Claude | 📋 TODO |
| 9 | [IG-50](#ig-50) | Prirodni nivoi: sva lica pre ponavljanja, iste animacije ne kreću zajedno | Claude | 🔄 In progress |
| 10 | [AR-37](#ar-37) | Proveriti novu nemačku varijaciju Panharda 178 | Claude | 🔄 In progress |
| 11 | [EN-02](#en-02) | Animacije se učitavaju po potrebi, nekoliko sekundi pre upotrebe, i na sporoj vezi | Claude | 📋 TODO |
| 12 | [EN-03](#en-03) | Sve 3D scene se učitavaju brže: manji modeli i teksture, modeli i animacije po potrebi | Claude | 📋 TODO |
| 13 | [KT-02](#kt-02) | Katalog: snimak modela bez bočnih prozora, možda i video | Claude | 📋 TODO |
| 14 | [UI-02](#ui-02) | Naslovna: oznaka 2D ili 3D za svaku igru, kao oznaka 2P | Claude | 📋 TODO |
| 15 | [UI-03](#ui-03) | Naslovna: mesec događaja za četiri igre bez njega | Vlasnik, Claude | 📋 TODO |
| 16 | [KT-03](#kt-03) | Katalog: MG 42 detaljan se briše, svuda se koristi obični MG 42 | Claude | 📋 TODO |
| 17 | [KT-04](#kt-04) | Katalog: rangiran spisak modela koji nisu potrebni za Drugi svetski rat u Jugoslaviji | Claude | 📋 TODO |
| | **[Mobilno testiranje](#mobilno)** | | | |
| 18 | [MO-09](#mo-09) | Kraljevo i Crveni krst: brži početak na sporoj vezi | Claude | 📋 TODO |

<a id="todo"></a>
## TODO

<a id="ig-47"></a>
### IG-47 · Oštrelj: odbrana voza

[Oštrelj](../scenes/ostrelj/Main.js) je posle uvoda nivo po [razradi igre](KONTEKST.md#partisan-railway); ostaje:

- [ ] **Čeka modele** (Codex, Claude): 3D modele trupaca, panja, plota, plasta sena i štale ([LineCover](../core3d/actor/buildings/LineCover.js) ih do tada crta prostim oblicima, a štalu kao brvnaru); drveni most preko potoka u useku; vodotoranj (do tada drveni rezervoar na stubovima, `waterStation` u sceni).
- [ ] **Zvuci okruženja** (Claude)
  - Šta: u uvodu vetar kroz jele i ptice, koraci borca koji kasni po šljunku, pištaljka lokomotive na polasku (jedan dug i dva kratka), dahtanje pare koje se ubrzava s vozom, kloparanje točkova i klicanje mase uz pozdrav; u borbi, ispod pucnjave, vetar, točkovi i para.
  - Izvori: imamo [vetar](../assets/sounds/wind.mp3) i [korake po šljunku](../assets/sounds/footstep-gravel-01.mp3); ostalo Claude sam bira i preuzima kao CC0 snimke sa Wikimedia Commons i OpenGameArt, ili umanjen MP3 pregled sa Freesounda, jer original traži nalog (vlasnik); priprema i poreklo idu u [SOURCES](../assets/sounds/SOURCES.md).
  - Zamke: uvod ide pre Starta, a [AudioSession](../core/io/audio/AudioSession.js) pre Starta pušta samo neprostorne zvukove menija (`beforeStart`), pa zvuk uvoda traži izmenu zajedničkog zvuka, uz jedinični test.
- [ ] **Igrivo na dodirnom ekranu** (Vlasnik, Claude)
  - Sada: prst prevučen preko ekrana okreće top, a dugme dole desno puca dok se drži; strelica nema, jer topdžija ne hoda. Toplota cevi se vidi ispod nišana, a oznake na ivicama ekrana pokazuju neprijatelje.
  - Vlasnik odlučuje o predlogu: ostaje ovako, jer jedno prevlačenje preko celog položenog telefona okreće top za oko 200°, pa se neprijatelj s druge strane pruge stiže jednim potezom.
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

Scena iz grupe Others na naslovnoj ([scena](../scenes/spomeniks/)) postaje virtuelni muzej na otvorenom, u kom posetilac obilazi najpoznatije jugoslovenske spomenike (vlasnik). Ispod je predlog; spomenici, tekstovi koje igrač čita i elementi igre čekaju vlasnikovu odluku.

**Prostor.** Scena već stoji na reljefu Jugoslavije ([yu-crop](../assets/images/heightmaps/yu-crop.png)), pa svaki spomenik stoji na svom približnom geografskom mestu, a razmak se sabija toliko da hod od jednog do drugog traje 20–40 s. Svaki spomenik ima svoj uređen plato sa ambijentom svog kraja; između njih vodi staza (pojas tla druge boje), sa putokazima i daljinom do sledećeg.

**Spomenici.** Već ih imamo pet ([Spomenik.js](../core3d/actor/buildings/Spomenik.js)); predlog za nove ide redom, od najprostijeg za izradu:

| Spomenik | Mesto i godina | Ambijent platoa | Izrada |
|---|---|---|---|
| Kosmaj (imamo) | Kosmaj, 1971 | proplanak u listopadnoj šumi | — |
| Kadinjača (imamo) | kod Užica, 1979 | kamenita kosa, borovi | — |
| Podgarić (imamo) | Moslavačka gora, 1967 | livada na blagom brdu | — |
| Ilirska Bistrica (imamo) | Slovenija, 1965 | kraški kamen, suva trava | — |
| Kosovska Mitrovica (imamo) | Kosovo, 1973 | brdo iznad grada | — |
| Tjentište | dolina Sutjeske, 1971 | kanjon, Maglić u pozadini, bukova šuma | dva rasečena kamena bloka: prost model iz Blender skripta |
| Kozara (Mrakovica) | Kozara, 1972 | krug proplanka u gustoj šumi | prsten uspravnih stubova sa prorezima: prost |
| Kameni cvet | Jasenovac, 1966 | ravna livada uz Savu, vrbe, staza od železničkih pragova | ljuska cveta: srednje teško |
| Makedonium | Kruševo, 1974 | brdo iznad varoši | kupola sa staklenim „očima”: srednje |
| Petrova gora | Kordun, 1981 | vrh šumovite gore, magla | zakrivljena zgrada obložena limom: srednje |
| Bubanj | Niš, 1963 | park sa stazom | tri pesnice: teško, možda kasnije |

**Kretanje.** Hod iz trećeg lica, kao sada, i trk; mapa muzeja (dugme) sa stanicama, na koju se klikne i posetilac se prebaci do platoa. Kada posetilac stigne na plato, kamera jednom kratko obiđe spomenik, pa vraća kontrolu.

**Elementi igre.** Pasoš posetioca: pečat za svaki obiđen spomenik (zadrška na platou), brojač „3/11” i završni ekran kad su svi obiđeni. Kartica na platou: ime, mesto, godina, autor i događaj kome je posvećen, iz [texts.js](../scenes/texts.js). Foto režim: bez interfejsa, slobodna kamera.

**Animacije i ambijent.** Zastave već vijore; dodati ptice nad šumom, oblake koji se kreću, maglu u dolinama, počasnu stražu na ulazu (postojeći pozdrav) i klizač za doba dana ispod.

- [ ] Vlasnik: izbor novih spomenika i redosled izrade; tekstovi kartica i pečata pre ulaska u igru.
- [ ] Claude: podaci spomenika na jednom mestu (mesto na reljefu, plato, ambijent) u [Spomenik.js](../core3d/actor/buildings/Spomenik.js), raspored platoa i staza na reljefu, putokazi.
- [ ] Claude: novi spomenici redom iz tabele, svaki kao model sa README-om i pričom u katalogu ([Spomenici](http://localhost:8080/pages/catalog.html#3d/scenografija/spomenici/spomenik-na-kosmaju)).
- [ ] Claude: mapa muzeja sa prelaskom do stanice, kratak obilazak kamerom, pasoš sa pečatima i završni ekran.
- [ ] Claude: ambijent svakog platoa (drveće, kamen, trava, magla) i animacije (ptice, oblaci, straža).

- [ ] Ideja (vlasnik): klizač za doba dana i vreme, jer betonski spomenici menjaju karakter sa svetlom: zlatni sat sa dugim senkama po betonu, gusta magla iz koje spomenik izranja, noć sa reflektorom odozdo i zvezdama.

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
### AR-33 · Povezivanje gotovih lica

Obim je korišćenje već nacrtanih lica iz [kataloga](../catalog/stories/characters3d.js), bez novog crtanja. Neprihvaćeno [lice oficira sa brkovima](../assets/images/sources/nemci/ss-officer-face-02/README.md) ostaje sačuvano, ali se ne koristi u igrama kao odobren izgled.

- [ ] Claude: dovršiti korišćenje gotovih lica u igrama, uključujući dodatna lica koja su još samo u katalogu; raspodelu sprovesti kroz [IG-50](#ig-50). Za izbor i mape polaziti od postojećih kataloških podataka, [partisanLooks](../core3d/actor/derived/ww2/partisanLooks.js), [Chetnik](../core3d/actor/derived/ww2/Chetnik.js), [ChetnikSubara](../core3d/actor/derived/ww2/ChetnikSubara.js), [ssRiflemanLook](../core3d/actor/derived/ww2/ssRiflemanLook.js), [ssGunnerLook](../core3d/actor/derived/ww2/ssGunnerLook.js) i [GermanLowpoly](../core3d/actor/derived/ww2/GermanLowpoly.js). Već povezano ne prepravljati bez potrebe.
- [ ] Claude: proveriti izbor svih pripremljenih lica i vraćanje prvobitnog kroz postojeće uniforme, oznake i oružja, učitavanje mapa i pokret glave. Sačuvati istu odeću, šubare i kape, opremu, modele, kosture i klipove; provere prema [dozvolama](DOCS.md).

<a id="ar-35"></a>
### AR-35 · Maršal Tito

[Odvojeni crteži odeće, oznaka i lica](../assets/images/sources/partizani/tito-1944/README.md) povezani su i pregledani u katalogu. Ograničenja kroja i istorijskih uzora zabeležena su uz art.

Pripremljen je i zaseban [nizakopoligonalni model](../assets/models/character/soldier/marsal-tito/README.md), sa istim teksturama, promenjenom glavom i kratkom bluzom. Njegov opis u katalogu koristi postojeće prilagođavanje zajedničkih klipova kosturu.

Claude treba da proveri i oslonac ove izvedenice kroz prelaze: sa postojećim `motionHips` prilagođavanjem izmereno je najmanje Y ≈ −0,0011 m u stajanju, −0,0099 m u hodu i −0,0232 m u trčanju; salutiranje ostaje oko −0,001 m. Merenja su sačuvana u pripremi modela; doterivanje zajedničkog prilagođavanja klipova ostaje deo zadatka ispod.

- [ ] Claude: prilagoditi zajedničke animacije modelu [NaziOfficer](../core3d/actor/derived/ww2/NaziOfficer.js), koji koriste i SS oficir i maršalska varijacija. Izmereni đonovi u početnoj pozi su na Y ≈ 0,00014 m, ali `Standing Idle` ih spušta na −0,073 m, `Dwarf Idle` na −0,110 m; `Walk` doseže −0,027 m, `Pistol Walk` −0,104 m, `Running` −0,019 m, `Pistol Run` −0,094 m, `Salute` −0,020 m. Telo i koren prikaza ostaju na Y=0, bez podizanja. Proveriti razliku kostura i podešavanje `motionHips` kroz postojeće `fittedClips/groundClips` u [učitavaču](../core3d/loaders.js); model trenutno nema to prilagođavanje. Ne rešavati jednim proizvoljnim podizanjem za sve klipove. Proveriti stvarne deformisane đonove kroz ceo ciklus golorukog i naoružanog stajanja, hoda, trčanja i salutiranja, uključujući prelaze; sačuvati oslonac posle smrti i obe uniforme. Dijagnoza je izmerena na modelu u pregledaču, bez menjanja arta ili koda.
- [ ] Claude: pre primene u nivou uskladiti godinu prikaza sa [uzorima iz 1944](references/ww2-yu/tito/README.md); pripremljenu maršalsku kombinaciju iz [kataloga](../catalog/stories/characters3d.js) ne prenositi u raniji Bihać bez rešavanja vremenskog okvira.

<a id="ig-50"></a>
### IG-50 · Prirodni nivoi

U nivou likovi istog modela nose sva njegova lica pre nego što se neko ponovi ([ART](ART.md#3d)), a likovi ne izvode iste pokrete u isto vreme ([ARHITEKTURA](ARHITEKTURA.md#standardna-stanja-aktera)). Različita lica sada dodeljuju Oštrelj (nemačkim strelcima i četnicima), Kraljevo (četnicima) i Jablanica (Italijanima).

- [ ] Claude: kako [AR-33](#ar-33) daje lica, rasporediti lica redom gde se modeli ponavljaju: Drvar (branioci dvorišta i kolona, padobranci), Oštrelj (18 nemačkih strelaca na četiri kombinacije, osam boraca na dva lica), Crveni krst i Rajlovac (po deset stražara nasumično od četiri–pet modela), Kraljevo (25 nemačkih strelaca istog modela), Bihać (sedam nasumičnih od četiri partizana) i Jablanica (partizani; dvaput lice sa brkovima).

<a id="ar-37"></a>
### AR-37 · Nemački Panhard 178

[Nova varijacija](../assets/models/vehicle/armored-car/panhard-178/german-dunkelgrau.glb) i [poreklo crteža](../assets/images/sources/vehicles/panhard-178-german/README.md): izbori u katalogu su `Dunkelgrau` (podrazumevani) i `Maskirna`. Nove teksture nacrtane su iz čistih UV šablona, bez stare francuske šare; geometrija i postojeći odvojeni krstovi sačuvani su. Nisu pripisani jedinica, tačno mesto ili datum; oznaka na zadnjoj strani kupole ostaje postojeća projektna rekonstrukcija.

- [ ] Claude: proveriti promenu između oba izgleda i povratak prethodnog prikaza u [katalogu vozila](../catalog/stories/vehicles3d.js), oznake i UV šavove iz više uglova, pokretne delove i postojeće faze `hit/dead/wreck`, po [dozvolama](DOCS.md). Modeli imaju istu geometriju i materijale; pregled na modelu nije pokretan.

<a id="en-02"></a>
### EN-02 · Animacije po potrebi

Animacije lika se sada učitavaju zajedno sa njegovim modelom ([withClips](../core3d/actor/characters/withClips.js), [models](../core3d/assets/models.js)), pa nivo na početku čeka i one koje pušta tek kasnije ili nikad (vlasnik). Pokret se već može učitati sam i dodati likovima u igri ([ARHITEKTURA](ARHITEKTURA.md#standardna-stanja-aktera)).

- [ ] Claude: nivoi na početku učitavaju samo animacije potrebne od prvog kadra, a ostale po potrebi, ne tek kad treba da se puste, nego nekoliko sekundi ranije, kada nivo zna da dolaze (na primer kad se zaseda ili prepreka pojavi na vidiku). Rok se računa za sporu vezu, pa se animacija traži dovoljno rano da stigne i tada (vlasnik).

<a id="en-03"></a>
### EN-03 · Brže učitavanje 3D scena

Sve 3D scene se predugo učitavaju, a na sporoj vezi igrač odustaje pre Starta (vlasnik). Konkretni slučajevi su Kraljevo i Crveni krst ([MO-09](#mo-09)); animacije po potrebi vodi [EN-02](#en-02).

Izmereno (`npm run load-size`, [TESTING](TESTING.md)), MB pre Starta, posle olakšanja FBX modela, slika zgrada, skrivenih strana i decimacije Nikoletine ([OBRADA-3D](OBRADA-3D.md#obavezne-optimizacije)): Kraljevo 22,3 (bilo 31,3), Oštrelj 14,7 (23), Drvar 13,7 (26), Crveni krst 10,3 (15,5), Jablanica 9,6 (13,3), Rajlovac 8,5 (10,8), Bihać 8,4 (11,1), Spomenici 4,7 (4,9); 2D igre do 11,6. Jablanica i Bihać sada učitavaju i Radnika, Partizana lowpoly i Danicu, pa su teže nego pri prošlom merenju (7,4). Najveći deo su i dalje modeli likova.

Najteži modeli pre Starta, u svim 3D scenama (`LOAD_SIZE_FILES=40 npm run load-size`, MB na disku, posle olakšanja). Vojnici su najveći deo i dele ih mnoge scene:

| MB | Model | Scene |
|---:|---|---|
| 1,3 | [Radnik](../assets/models/character/soldier/resistance-fighter/model.fbx) | Kraljevo, Crveni krst, Oštrelj, Jablanica, Drvar, Bihać |
| 1,0 | [Ju 52](../assets/models/aircraft/ju52/model.glb) | Drvar |
| 0,8 | [Opel Blitz](../assets/models/vehicle/truck/opel-blitz/model.glb) | Kraljevo |
| 0,8 | [SS vojnik](../assets/models/character/soldier/nazi/model.fbx) | Kraljevo, Crveni krst, Rajlovac |
| 0,7 | [SS mitraljezac](../assets/models/character/soldier/german-machine-gunner/model.fbx) | Kraljevo, Crveni krst, Oštrelj, Jablanica, Rajlovac, Drvar, Bihać |
| 0,7 | [Nacistički oficir](../assets/models/character/soldier/nazi-officer/model.fbx) | Kraljevo, Crveni krst, Rajlovac |
| 0,7 | [Koča](../assets/models/character/soldier/partisan/model.fbx) | Kraljevo, Oštrelj, Jablanica, Drvar, Bihać, Spomenici |
| 0,6 | [Nikoletina](../assets/models/character/soldier/soviet-partisan/model.fbx) | Kraljevo, Oštrelj, Drvar |
| 0,6 | [Nemački vojnik](../assets/models/character/soldier/german-soldier/model.fbx) | Kraljevo, Crveni krst, Oštrelj, Rajlovac |
| 0,6 | [Četnik](../assets/models/character/soldier/cetnik/model.fbx) | Kraljevo, Oštrelj |
| 0,6 | [Partizan lowpoly](../assets/models/character/soldier/partisan-lowpoly/model.fbx) | Kraljevo, Oštrelj, Jablanica, Drvar, Bihać |
| 0,5 | [Danica](../assets/models/character/soldier/woman-jacket/model.fbx) | Kraljevo, Oštrelj, Jablanica, Drvar, Bihać |
| 0,5 | [Spomenik ratnicima](../assets/models/building/monument/milutin.glb) | Kraljevo |
| 0,5 | [Crkva u Drvaru](../assets/models/building/drvar-church/church.glb) | Kraljevo, Drvar |

Modeli sa najviše trouglova, u svim 3D scenama, po modelu (lik ili predmet se u sceni crta onoliko puta koliko ga ima). MG 42 ima više trouglova od većine vojnika:

| Trouglova | Model | Scene |
|---:|---|---|
| 12.390 | [Danica](../assets/models/character/soldier/woman-jacket/model.fbx) | Kraljevo, Jablanica, Drvar, Oštrelj, Bihać |
| 11.266 | [SS vojnik](../assets/models/character/soldier/nazi/model.fbx) | Kraljevo, Crveni krst, Rajlovac |
| 10.281 | [SS mitraljezac](../assets/models/character/soldier/german-machine-gunner/model.fbx) | Kraljevo, Crveni krst, Jablanica, Rajlovac, Drvar, Oštrelj |
| 9.921 | [Radnik](../assets/models/character/soldier/resistance-fighter/model.fbx) | Kraljevo, Crveni krst, Jablanica, Drvar, Oštrelj, Bihać |
| 9.704 | [Koča](../assets/models/character/soldier/partisan/model.fbx) | Kraljevo, Jablanica, Drvar, Oštrelj, Bihać, Spomenici |
| 9.548 | [Nacistički oficir](../assets/models/character/soldier/nazi-officer/model.fbx) | Kraljevo, Crveni krst, Rajlovac |
| 8.485 | [Ruševna zgrada](../assets/models/building/town/ruins-building/ruins-building.fbx) | Drvar |
| 8.490 | [MG 42](../assets/models/weapon/mg-42/model.fbx) | Drvar, Bihać |
| 8.207 | [He 111](../assets/models/aircraft/heinkel-he-111/model.fbx) | Rajlovac |
| 8.182 | [Vojni kamion](../assets/models/vehicle/truck/army-truck/model.fbx) | Kraljevo |
| 7.436 | [Nemački vojnik](../assets/models/character/soldier/german-soldier/model.fbx) | Kraljevo, Crveni krst, Rajlovac, Drvar, Oštrelj |
| 6.999 | [Nikoletina i četnički mitraljezac](../assets/models/character/soldier/soviet-partisan/model.fbx) | Kraljevo, Jablanica, Drvar, Oštrelj, Bihać |
| 6.907 | [Brvnara](../assets/models/building/town/cabin/cabin.fbx) | Drvar, Oštrelj |
| 6.783 | [Mira](../assets/models/character/soldier/woman-suit/model.fbx) | Oštrelj |
| 6.245 | [Ju 52](../assets/models/aircraft/ju52/model.glb) | Drvar |
| 6.206 | [Četnik](../assets/models/character/soldier/cetnik/model.fbx) | Kraljevo, Oštrelj |

- [ ] Claude: smanjiti modele i teksture: manje rezolucije tekstura po veličini na ekranu, uklanjanje nekorišćenih delova, manje trouglova gde se ne vidi razlika; izgled prihvaćenog arta ostaje isti ([ART](ART.md)).
- [ ] Claude: dinamičko učitavanje modela u scenu: pre Starta samo ono što se vidi u prvom kadru, ostalo u igri pre nego što uđe u vidno polje, sa prostim zamenskim oblikom dok ne stigne; neuspelo učitavanje se pokušava ponovo, ne ruši nivo. Zajednički kod dobija unit test.
- [ ] Claude: dinamičko učitavanje animacija u sam model, po [EN-02](#en-02).

Istraženo: GitHub Pages šalje fajlove sabijene samo gzip-om, drži ih u kešu pregledača 10 minuta (`max-age=600`), a svako objavljivanje menja oznaku svih fajlova, pa ih igrač tada preuzima ponovo. Nijedan od 164 GLB modela nije sabijen (meshopt, Draco, KTX2). Kraljevo pre Starta učitava 164 JS modula (2,9 MB) u lancu do 8 nivoa, a [ammo.js](../libs/ammo.js) (1,9 MB) se uvozi odmah preko [fizike](../core3d/physics/index.js). Redom po dobitku prema ceni, svaka mera se meri pre i posle:

- [ ] Claude: `load-size` meri i bajtove koje igrač stvarno preuzme, sabijene gzip-om (StuG: 2,26 MB na disku, 0,65 MB preko mreže); sve procene ispod se računaju po njima.
- [ ] Claude: modele sabiti meshopt-om (`EXT_meshopt_compression`) jednom, ručno, alatom [gltf-transform](https://gltf-transform.dev/cli) (`optimize --compress meshopt`, uz `prune`, `dedup`, `resize`), bez build koraka; u učitavanju GLB-a samo `GLTFLoader.setMeshoptDecoder` iz `libs/three` (oko 20 KB, bez WASM-a). Sabija i animacije, što Draco ne radi. Očekivano 30–60% manje od samog gzip-a; izgled se proverava u katalogu.
- [ ] Claude: service worker koji `/assets/` i `/libs/` drži u kešu po spisku hash-eva fajlova, koji skripta pravi pre komita: ponovna poseta i poseta posle objavljivanja ne preuzimaju ponovo 15–31 MB. Rizik su zastareli fajlovi, pa nova verzija spiska mora pouzdano da zameni staru.
- [ ] Claude: `modulepreload` spisak po sceni, napravljen skriptom iz grafa uvoza: moduli se traže paralelno umesto u lancu od 8 nivoa (na mobilnoj vezi oko 1–2 s).
- [ ] Claude: [ammo.js](../libs/ammo.js) učitati dinamičkim `import()` tek kad scena pokrene fiziku, ne odmah sa njenim kodom.
- [ ] Možda: KTX2/Basis teksture (`KTX2Loader`, `toktx`) samo ako telefoni ostaju bez memorije ili seckaju: smanjuju memoriju grafičke kartice 4–8 puta prema WebP-u, ali preuzimanje obično nije manje.
- [ ] Možda: `THREE.LOD` za daleke zgrade i avione, gde dodatni prosti modeli vrede svoj trud.

Ne isplati se sada: Draco (sporije raspakivanje, ne sabija animacije), esbuild samo za objavljivanje (JS je oko 1 MB od 15–31 MB, a objavljeno bi se razlikovalo od testiranog), WebGPU (još eksperimentalan), Brotli (Pages ga ne nudi).

- [ ] Gotovo kad: merenje pokazuje kraće čekanje do Starta u svakoj 3D sceni sa naslovne, a scene i dalje izgledaju isto.

<a id="kt-02"></a>
### KT-02 · Snimak modela iz kataloga

Katalog dobija alat za slikanje modela: snimak samo središnjeg prikaza, bez prozora sa strane (vlasnik).

- [ ] Claude: dugme u [katalogu](../pages/catalog.html) koje čuva PNG trenutnog kadra, u veličini prikaza; slika se uzima odmah posle crtanja kadra, jer WebGL posle njega briše sliku. Zajednički kod dobija unit test.
- [ ] Možda, ako je prosto: snimanje videa istog prikaza (`canvas.captureStream` i `MediaRecorder`, WebM), start i stop jednim dugmetom.

<a id="ui-02"></a>
### UI-02 · Oznaka 2D ili 3D na naslovnoj

Svaka igra na [naslovnoj](../index.html) dobija oznaku 2D ili 3D na slici, kao postojeća oznaka `2P` (`arcade-players`) (vlasnik).

- [ ] Claude: oznaka na svakoj kartici, u stilu i na mestu uz `2P`, tako da se obe vide kad ih igra ima.

<a id="ui-03"></a>
### UI-03 · Mesec događaja na naslovnoj

War Games na naslovnoj idu po godini i mesecu ([KONTEKST](KONTEKST.md#sastav-igara)). Četiri igre imaju samo godinu, jer im okvir obuhvata više meseci ili nije vezan za jedan događaj:

- [ ] Partisan Railway, 1942: pruga radi od maja 1942, a mesec boravka Vrhovnog štaba u vagonima kod Oštrelja nije utvrđen ([ISTORIJA](ISTORIJA.md#partizanska-železnica-19411944--polazište-za-partisan-railway)); sada stoji posle Franje Kluza.
- [ ] Partisan Squadron, 1944: Vrhovni štab je na Visu od 7. juna, eskadrila od oktobra 1944 ([ISTORIJA](ISTORIJA.md#vis-1944--polazište-za-partisan-squadron)); sada stoji posle Drvara (25. maj).
- [ ] Syrmian Front, 1944: bojišta su od jeseni 1944. do proboja 12. aprila 1945 ([ISTORIJA](ISTORIJA.md#sremski-front-19441945--polazište-za-syrmian-front)); sada je poslednja igra 1944.
- [ ] Trieste Operation, 1945: etape idu od Like (20. mart) do Trsta (početak maja) ([ISTORIJA](ISTORIJA.md#trst-1945--polazište-za-trieste-operation)).

<a id="kt-03"></a>
### KT-03 · Jedan MG 42

[MG 42 detaljan](http://localhost:8080/pages/catalog.html#3d/oruzje/mg-42-detaljan) se briše, a svuda se koristi [MG 42](http://localhost:8080/pages/catalog.html#3d/oruzje/mg-42) (vlasnik). Detaljni model ([weapon/mg-42](../assets/models/weapon/mg-42/model.fbx), 8.490 trouglova) nosi Nikoletina ([SovietPartisan.js](../core3d/actor/derived/ww2/SovietPartisan.js)), pa i četnici napravljeni na njemu.

- [ ] Claude: Nikoletina i svi drugi korisnici `mg42Detailed` ([weaponModels.js](../core3d/actor/weaponModels.js)) dobijaju obični MG 42, sa držanjem proverenim u katalogu; brišu se priča u [katalogu](../catalog/stories/props3d.js), `mg42Detailed` i model sa folderom, ako ga niko drugi ne koristi.

<a id="kt-04"></a>
### KT-04 · Modeli van rata u Jugoslaviji

Spisak svih modela u katalogu koji nisu potrebni za Drugi svetski rat u Jugoslaviji, rangiran (vlasnik).

- [ ] Claude: spisak sa razlogom za svaki model, poređan od najmanje potrebnog, uz napomenu koje ga igre ili priče koriste; ništa se ne briše bez vlasnikove odluke.

<a id="mobilno"></a>
## Mobilno testiranje

Nalazi vlasnika sa telefona, posle igranja sa naslovne. Zajednički kod (`core/`, `ui/`) dobija unit test, a ispravljen kvar test koji bez ispravke pada. Za proveru na položenom telefonu postoji `npm run mobile-check -- <igra>` ([TESTING](TESTING.md)), uz odobrenje vlasnika jer otvara pregledač.

<a id="mo-09"></a>
### MO-09 · Brži početak na sporoj vezi

[Kraljevo](../scenes/kraljevo/Main.js) i [Crveni krst](../scenes/crveni-krst/Main.js) se predugo učitavaju na sporoj vezi, pa igrač odustaje; udaljeni objekti treba da se učitavaju u igri, kako ulaze u vidno polje (vlasnik).

Merenje je u [EN-03](#en-03): Kraljevo 31,3 MB, Crveni krst 15,5 MB.

- [ ] Claude: odrediti šta je u obe igre potrebno od prvog kadra.
- [ ] Claude: pre Starta učitati samo blisko okruženje i likove prvog kadra; udaljene zgrade i objekte učitavati u igri pre nego što uđu u vidno polje, sa prostim zamenskim oblikom dok ne stignu. Animacije idu po istom pravilu kroz [EN-02](#en-02).
- [ ] Gotovo kad: merenje pokazuje koliko je bajtova manje pre Starta u svakoj igri, a igra se igra dok ostatak stiže.

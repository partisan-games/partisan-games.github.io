# PLAN

Otvoreni poslovi projekta, bez istorije.

| # | ID | Posao | Status |
|---|---|---|---|
| 1 | [KAT-LAKI-MODELI](#kat-laki-modeli) | Automatski odbiti lakši model nivoa koji nema dostupnu stavku u katalogu | 📋 TODO |
| 3 | [TENK-GRANATA](#tenk-granata) | Ista granata koja stvarno leti za igrača, neprijateljske tenkove i topove u 3D | 📋 TODO |
| 35 | [CEV-NISAN](#cev-nisan) | Svaka cev u igri se okreće, nišani, puca, pa tek onda pogodi ili promaši | 📋 TODO |
| 4 | [PRVA-KRILA](#prva-krila) | 3D nivo slobodnog leta u Potezu 25: pomoć Kozari, jun–jul 1942 | 📋 TODO |
| 5 | [AI-VOJNICI](#ai-vojnici) | Zajedničko odlučivanje vojnika, od Drvara do drugih igara | 📋 TODO |

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

Urađena stavka se briše, a trajne odluke idu u matične dokumente. ID-jevi se ne koriste ponovo. [Podela znanja](DOCS.md#gde-pripada-znanje)

<a id="kat-laki-modeli"></a>
## KAT-LAKI-MODELI · Obavezna provera pre ulaska u nivo

Pravilo je već upisano u [katalog](KATALOG.md#lakši-model-prvo-u-katalog). Predlog sprovođenja proveravan je na reviziji `04fc1fb5` i postojećim izmenama radne kopije. Sadašnji [test pokrivenosti](../tests/unit/catalog/catalogCoverage.test.js#L98) poredi module, pa dva modela iz istog modula mogu proći sa jednom pričom. [CI](../.github/workflows/ci.yml) već pokreće `npm test`.

1. [ ] Popiši lakše mreže povezane sa nivoima i njihove javne stavke, uključujući modele za daljinu i modele koje igra koristi na svim udaljenostima. Prođi kroz zajedničke opise, odložena učitavanja i starije nazive kao `light.glb` i `model-far.glb`. Gde ista mreža nema javnu stavku, prvo je dodaj ili ukloni njenu vezu iz nivoa.
2. [ ] U zajedničkom opisu označi lakšu mrežu i poveži je sa ID-jem stavke koja je prikazuje. Izvedi popis kataloških putanja iz stvarnih priča i njihovih opisa, uz postojeći [generator indeksa](../scripts/catalogIndex.js). Nivo treba da koristi taj registrovani opis i istu normalizovanu putanju do GLB, FBX ili OBJ fajla. Dodaj proveru novih sirovih putanja do lakših resursa u kodu nivoa i zajedničkim učitavačima. Ime fajla koristi kao pomoć pri pronalaženju, uz izričitu oznaku u opisu modela.
3. [ ] Dodaj proveru u `npm test` i zahtevaj prolazak postojećeg CI posla pre spajanja. Provera pada ako se ukloni ili sakrije stavka, ako njen pregled pokazuje drugi fajl, ako putanja nedostaje ili ako nivo zaobiđe zajednički opis. Dokaži negativan slučaj na [Kukuruzu](../pages/catalog.html#3d/kukuruz), koji koristi lakšu mrežu na svim udaljenostima, i na zasebnom modelu za daljinu, pa potvrdi da njihove ispravne stavke i postojeći nivoi prolaze. Provera se izvršava van igre.

<a id="tenk-granata"></a>
## TENK-GRANATA · Granata koja leti, zajednička za sve 3D topove

**Stanje.** U 3D igrama postoje tri nepovezana načina pucanja topom:

- Igračev tenk u [Kraljevu](../scenes/kraljevo/Main.js) ([TankGun](../core3d/physics/TankGun.js#L95-L125)) već u trenutku opaljenja bira pogođeni cilj i tačku eksplozije, a granatu zatim samo pomera pravom linijom između njih ([TankGunModel](../core3d/physics/TankGunModel.js#L66-L80)). Meta koja se pomeri za vreme leta ipak je pogođena, a zaklon koji se nađe na putu ne zaustavlja granatu. Granata nema luk, pa punjenje ne određuje brzinu, nego mesto pada na tlu.
- Neprijateljski tenk ([EnemyTank](../core3d/actor/tank/EnemyTank.js#L174-L191)) i top ([EnemyGun](../core3d/actor/artillery/EnemyGun.js#L101-L119)) u [Kraljevu](../scenes/kraljevo/Main.js) i [Dalmaciji](../scenes/dalmatia/Main.js) ne ispaljuju granatu. Pogodak određuju bacanjem kocke u krug oko cilja, a ista logika je prepisana u obe klase. Igrač vidi blesak i eksploziju u istom trenutku ([EnemyTankModel](../core3d/actor/tank/EnemyTankModel.js#L53-L60), [EnemyGunModel](../core3d/actor/artillery/EnemyGunModel.js#L71-L79)), bez granate između, pa ne može da je izbegne. Promašaj blizu tenka ne nanosi nikakvu štetu, a direktan pogodak uvek nanosi punu.
- [Jablanica](../scenes/jablanica/Main.js#L183-L236) ispaljuje telo u Ammo fizici, sa padom i sudarom. Ono je vezano za scenu i ostaje van ovog posla, jer top sa tvrđave i fizičko bacanje kamenja čine posebnu mehaniku.

2D granate ([Shell](../core/gameplay/bodies/projectiles/Shell.js), [Cannonball](../core/gameplay/bodies/projectiles/Cannonball.js)) već lete sa padom i pogađaju ono što preseku na putu; to je uzor.

**Cilj.** Granata, a ne trenutak opaljenja, odlučuje o pogotku. Igrač i neprijatelji koriste isto telo: let pod padom, pogodak u prvo što presečeni deo putanje dodirne (zid, tlo ili meta) i eksplozija na tom mestu. Igrač vidi neprijateljsku granatu, može da je izbegne pokretom, a zaklon je zaustavlja.

**Odluke vlasnika koje ostaju.** Cev se ne podiže; punjenje nosi granatu dalje. Slabo punjenje pogađa niske stvari blizu, a puno ih preleće. Domet ostaje 20–120 m, a traka snage zadržava isto značenje.

1. [ ] **Zajednička granata u `core3d`.** Napravi telo koje leti po koraku `dt`: pad sa igrinim faktorom kao `Shell.fall`, deo putanje jednog koraka proveren zrakom kroz čvrsta tela sveta i proverom udaljenosti od živih meta (`hitWidth`), kao u sadašnjem [`aim`](../core3d/physics/TankGun.js#L95-L118). Eksploziju sa štetom po udaljenosti i odbacivanjem labavih tela premesti iz [`TankGun.burst`](../core3d/physics/TankGun.js#L135-L155) u isti modul. Telo prima `random`, sat igre i `groundAt`, i ne koristi tajmere pregledača. Dodaj jedinični test jer je deo zajednički: pogodak u zid na putu, promašaj mete koja se pomerila i pad na tlo na zadatom dometu.
2. [ ] **Igračev top.** `TankGun` ispaljuje tu granatu. Punjenje određuje početnu brzinu, izračunatu tako da granata na ravnom tlu padne na napunjenom dometu, pa traka i nišan (`aimPoint`) pokazuju isto kao sada. `TankGunModel` crta granatu na njenom stvarnom položaju i u pravcu leta, umesto ravnomernog pomeranja od cevi do cilja; ožiljak na zidu ide sa stvarnog mesta udara. Ažuriraj [tankGun.test.js](../tests/unit/core3d/tankGun.test.js) i [tankGunModel.test.js](../tests/unit/core3d/tankGunModel.test.js).
3. [ ] **Neprijateljski tenk i top.** `EnemyTank` i `EnemyGun` ispaljuju istu granatu. Kocka zamenjuje ugaono rasipanje cevi: sadašnje `spread` po metru udaljenosti postaje ugao, pa šansa za pogodak na istom rastojanju ostaje približno ista, ali granata leti i zaklon je zaustavlja. Prepisana logika pucanja iz dve klase se briše. `EnemyTankModel` i `EnemyGunModel` prikazuju granatu u letu istim izgledom kao igračevu, a eksploziju na mestu udara kada granata stigne.
4. [ ] **Šteta oklopljenoj meti.** Oklopljena meta (tenk igrača, neprijateljski tenk) gubi zdravlje samo od direktnog pogotka, kao sada kod neprijatelja. Eksplozija u blizini ošteti samo nezaštićene mete (posada, pešadija). Igračeva eksplozija sada oštećuje i neprijateljski tenk do 4 m daleko; to prestaje. Tako granata od 37 mm stvarno deluje na oklop.
5. [ ] **Nivoi.** Pokreni sve testove nivoa [Kraljevo](../tests/unit/scenes/kraljevo/) i [Dalmacija](../tests/unit/scenes/dalmatia/), uz [enemyGun.test.js](../tests/unit/core/enemyGun.test.js) i [enemyGunModel.test.js](../tests/unit/core3d/enemyGunModel.test.js), i ažuriraj ih na novo ponašanje. Proveri igrivost: ako neprijatelji zbog zaklona pogađaju ređe, `spread` se podešava u istom prolazu.

Otvorena ideja, nije izabrana: oklop po strani pogotka (prednji, bočni, zadnji), po istorijskoj debljini oklopa iz izvora.

<a id="cev-nisan"></a>
## CEV-NISAN · Pogodak tek kad cev nišani

**Pravilo (vlasnik).** Svaka cev u igri se prvo okrene ka cilju i nanišani, zatim otvori vatru, i tek posle toga pogodi ili promaši. Pogodak se ne računa za cev koja gleda na drugu stranu. Idealno je da projektil zaista leti, kao u [TENK-GRANATA](#tenk-granata), ali to zasad nije neophodno.

**Stanje.** Na Kozari ([groundFire](../scenes/kozara/groundFire.js)) kocka odlučuje o pogotku samo po razdaljini. Kupole oklopnog voza pucaju tek kad im je cev do 3° od aviona, a pešadija i mitraljezi vozila samo u luku ispred sebe. Mitraljezi vozila i puške se ne okreću vidljivo, a posade haubica pucaju na sve strane. Neprijateljski tenk i top u Kraljevu i Dalmaciji opisani su u [TENK-GRANATA](#tenk-granata).

1. [ ] Popiši sve 3D cevi koje pucaju na igrača ili na koje igra računa pogodak: tenkove, topove, protivavionske topove, mitraljeze na vozilima i kulama, puške vojnika, oklopni voz. Uz svaku navedi da li se okreće i da li pogodak zavisi od smera cevi.
2. [ ] Zajednička provera „cev nanišanjena”: ugao između cevi i pravca ka cilju, za jednu ili više cevi jednog tela. Telo puca tek kad provera prođe. Model okreće kupolu i cev zajedničkim [turretAim](../core3d/actor/derived/turretAim.js), a pešak i mitraljezac se okreću telom ka cilju u granicama svog luka. Dodaj jedinični test, jer je deo zajednički.
3. [ ] Prevedi igre na tu proveru jednu po jednu, uz testove nivoa: Kozara (vozila, pešadija, posade topova), Ratweek (kule, Flakvierling, kolona), Kraljevo, Dalmacija i Oštrelj.
4. [ ] Projektil koji leti, kad se uradi [TENK-GRANATA](#tenk-granata): ista provera nišana, a o pogotku odlučuje let.

<a id="prva-krila"></a>
## PRVA-KRILA · Prvi borbeni letovi u 3D

**Naslov (vlasnik):** First Partisan Wings, podnaslov Help Kozara; naslov po Lekovićevoj knjizi *Prva partizanska krila*.

**Priča (vlasnik).** Borbeni letovi partizanske avijacije posle prelaska Kluza i Čajavca, sa aerodroma Urije i Međuvođe, jun–jul 1942, po [istoriji Franje Kluza](../scenes/franjo-kluz/README.md#kozara-majjul-1942) i [istraživanju avijacije](references/ww2-yu/avijacija/README.md):

1. **4. jun 1942.** Kluz u Potezu 25, sa Čajavčevim Breguetom 19, leti nad Banjom Lukom i rukom baca bombe od oko 10 kg.
2. **Ofanziva na Kozaru.** Napad na kolone kod Dubice; 14. juna Potez beži pred „Focke-Wulfom” koji ga goni.

**Let.** Slobodan let kao u World of Warplanes: miš pokazuje kuda avion leti, a avion se sam naginje i okreće ka tome; W/S gas, A/D ručni nagib. Penjanjem gubi brzinu, a prespor gubi uzgon. Kamera je iza aviona. Fizika leta je nova zajednička celina sa testovima; letovi [Franjo Kluza](../scenes/franjo-kluz/README.md), Ratweeka i Trsta ostaju.

**Scenario (vlasnik).** Na Kozari se vodi bitka, partizani su u okruženju, a Potez se probija ka njima i napada nemačke kolone, artiljeriju i slično oko obruča.

**Nivo: pomoć Kozari, jun–jul 1942** ([Leković, str. 56–64](references/ww2-yu/avijacija/README.md#tipovi-iz-knjiga-sa-znaciorg)). Od 10. juna obruč oko Kozare je zatvoren, Prijedor je pao, a 1. gorska divizija steže obruč sa zapada i preti aerodromu u Međuvođu. Kluz, sa Ivicom Mitracićem, poleće iz Lušci Palanke u Podgrmeču, izvan obruča (vlasnik), kao 1. jula preko doline Sane ka Kozari. Ciljevi su po letu od 14. juna:

1. **Polet** sa Jelašinovačkog polja kod Lušci Palanke, gde je Potez skriven pod vrbom kraj plasta sena.
2. **Preko Sane** ka obruču.
3. **Artiljerija** kod Vranovca: bombe rukom na haubice koje tuku Kozaru.
4. **Kolone** oko obruča, kao ona iz Bačvana ka Knežpolju: tenkovi, kamioni i motocikli, uz mitraljesku vatru i preostale bombe; na pruzi je oklopni voz.
5. **Bekstvo.** Na povratku za Potezom kreće „Focke-Wulf”. Igrač beži nisko preko Čedovače, iznad samog drveća, koristeći neravnine terena.
6. **Sletanje** na Jelašinovačko polje. Pobeda je sletanje, a ne obaranje gonioca.

Ovaj let se ne ponavlja u [Franjo Kluzu](../scenes/franjo-kluz/README.md), gde su prelazak, kolone i napad na Lušci Palanku u 2D.

**Mehanike**, realne po podrazumevanju:

- **Bombe rukom.** Oko 10 kg, iz radionice u Ljubiji; Mitracić ih baca na taster, a padaju po balističkoj putanji brzinom aviona, bez nišanske sprave.
- **Mitraljez.** Leković kaže samo da je napao „mitraljeskom vatrom”, a Lazarević da je na Potez „ugrađen mitraljez šarac” (str. 43–44), bez mesta. Postavljen je na zadnji prsten i puca iz njega Mitracić, jer MG 34 bez sinhronizatora ne može kroz propeler (odluka agenta po nalogu vlasnika); zadnji mitraljez ima i 2D Potez.
- **Poletanje i sletanje.** Let počinje na livadi; sletanje je dodir tla na polju dovoljno sporo i blago, a inače udes.
- **Šteta.** Platneni dvokrilac gubi zdravlje od pogodaka, pogođen motor gubi snagu i dimi, a oboren pada goreći.
- **Gonilac.** Leti brže, ali nisko ne može da prati Potez kroz doline; gađa kad ga ima pred sobom. Približen je Fw 189, jer Fw 58 nemamo (vlasnik).
- **Zvuk motora** jača i raste sa gasom, da se W i S čuju odmah.
- **Pokazivač sledećeg cilja** stoji na ivici ekrana, bez mape.

**Neprijatelji (vlasnik):** pre svega tenkovi i vozila. Izvori kažu samo da su nemački tenkovi pojačali obruč ([Kozara Offensive](https://en.wikipedia.org/wiki/Kozara_Offensive)), bez tipa, pa su to približenja po zaplenjenim francuskim tenkovima koje su Nemci 1941–42. koristili u Jugoslaviji ([oznake tenkova](references/ww2-yu/oznake-tenkova/README.md)): Hotchkiss i Renault R35. Uz njih idu kamioni Opel Blitz, Krupp sa haubicama od 10,5 cm i motocikli Zündapp, a sa zemlje puca pešadija sa MG 34. Na pruzi oko Kozare je i oklopni voz (vlasnik), sa oklopnom lokomotivom BR 57 i oklopnim vagonima. To je približenje, jer je napad na oklopni voz u kraju zabeležen krajem 1941. i početkom 1942 ([znaci.org](https://www.znaci.org/00001/165_8.pdf)), a u samoj ofanzivi nije potvrđen. Svi modeli već postoje.

**Svet** je po stvarnim visinama Potkozarja i Podgrmeča (SRTM), od Lušci Palanke do Kozare, sa Kozarom, Sanom i Čedovačom. Razdaljine su stvarne, bez skraćivanja (vlasnik), pa let traje desetak minuta pri 190 km/h. Za gonioca, čiji podtip Leković ne navodi, uzima se Fw 58, koji Mikić beleži na Kozari 1942; to je približenje, a model Fw 58 treba nabaviti.

**Redosled izrade:**

1. Zvuk motora.
2. Teren od Lušci Palanke do Kozare.
3. Poletanje i sletanje.
4. Bombe rukom i ciljevi.
5. Kolona i mitraljez.
6. Gonilac.

Uz svaki korak idu testovi, a probni let po odobrenju vlasnika.

**Otvoreno:**

- Mesto „šarca” i broj bombi u ovom letu.
- Tačni položaji Vranovca, Bačvana, Knežpolja i Čedovače na karti.

<a id="ai-vojnici"></a>
## AI-VOJNICI · Samostalno ponašanje vojnika

| # | ID | Posao | Status |
|---|---|---|---|
| 1 | [AI-01](#ai-01) | Ugovor scene, upravljača i tela i ponovljive situacije za proveru | 📋 TODO |
| 2 | [AI-02](#ai-02) | Opažanje, pamćenje i borba iz trenutnog položaja | 📋 TODO |
| 3 | [AI-03](#ai-03) | Izbor, rezervacija i promena zaklona | 📋 TODO |
| 4 | [AI-04](#ai-04) | Prva primena na pokretne padobrance u Drvaru | 📋 TODO |
| 5 | [AI-05](#ai-05) | Grupa procenjuje odnos snaga i raspoređuje članove | 📋 TODO |
| 6 | [AI-06](#ai-06) | Druga primena u Kraljevu sa pokretnim i rušivim zaklonom | 📋 TODO |
| 7 | [AI-07](#ai-07) | Stražari i ljudi na zadatom položaju u drugim scenama | 📋 TODO |
| 8 | [AI-08](#ai-08) | Provera prenosivosti, integracione regresije i pravilo za nove igre | 📋 TODO |

**Obim.** Zajednički AI donosi odluke pešadije o sklanjanju, držanju položaja, traženju izgubljene mete i napredovanju. Scena zadržava ciljeve misije, timove, talase, ishod, dozvoljene zone i pravila predaje. Telo i oružje zadržavaju kretanje, animacije, pucanje i štetu. U prvoj isporuci testiramo prenosivost između postojećih 3D igara. Ugovor za odluke radi na podacima i komandama, pa 2D scena kasnije može da obezbedi svoj priključak. Specifične uloge poput posade topa, padobranca u vazduhu, jurišnika sa bombom i putnika u vozu zadržavaju postojeća pravila i sposobnosti.

**Kako se čita.** Jedna radna linija, izvršilac se upisuje pri preuzimanju. Jedan poen znači jedan idealan radni dan. Procene su okvirne, bez određenih datuma. Svaka faza navodi ponašanje i dokaz za završetak. Provere su funkcionalne i determinističke. Ograničenja rada po koraku proveravaju se brojem poziva, bez merenja FPS-a ili vremena izvršavanja.

### Zatečeno stanje

Pregledano na reviziji `b83052bb` i tadašnjoj radnoj kopiji. Prošao je 91 postojeći ciljani test iz upravljača, scena i prikaza pešadije. Ovi testovi daju bazu za očuvanje ponašanja, a novi testovi proveravaće donete odluke.

| Kod | Šta već radi | Šta treba povezati |
|---|---|---|
| [Drvar](../scenes/drvar/Main.js#L627), [izbor položaja](../scenes/drvar/fightingPlace.js#L7) | Po sletanju bira zaklon ili otvoren položaj i računa put kroz `Streets`. Rezervaciju oslobađa na neuspešnoj početnoj ruti i smrti. | Dodati novu odluku kada položaj postane neupotrebljiv. `canOpenFire` spaja vidljivost i limit broja strelaca, pa ih novi upravljač mora dobiti odvojeno. |
| [CoverFighter](../core/gameplay/controllers/CoverFighter.js#L16), [Defender](../core/gameplay/controllers/Defender.js#L12), [FrontSoldier](../core/gameplay/bodies/soldiers/FrontSoldier.js#L127) | Prvi čuči po događaju `pin` i kontroliše rafal sa položaja. Drugi vodi municiju, punjenje, podizanje i pucanje iz zaklona. Telo već ima komande za kretanje, nišanjenje i prekid paljbe. | Jedna odluka o nameri po vojniku, uz postojećeg izvršioca akcije. `FrontSoldier` ima svoj način pucanja, a `Defender` ima stanje punjenja, pa je raspoloživost pucanja deo ugovora za konkretno telo. |
| [Kraljevo](../scenes/kraljevo/Main.js#L134), [Assault i Squad](../core/gameplay/controllers/Assault.js#L24) | Grupa deli cilj i rezervacije, opaža uklanjanje zaklona i pušta članove da napreduju u smenama. `Assault` prati i pomeranje zaklona. | Ovo je prvi kandidat za zajedničko upravljanje grupom i rezervacijama. Prvo zadržati postojeći režim napredovanja i način na koji scena određuje da je linija pala. |
| [PursuitAI](../core/gameplay/controllers/PursuitAI.js#L18), [Crveni krst](../scenes/crveni-krst/Main.js#L122) | Održava metu dok je vidljiva, pamti poslednju tačku, traži je i vraća se zadatku. Ruta dolazi iz scene. | Iskoristiti proverene ideje i ugovor sa scenom. Zadržati postojeća pravila šunjanja, svetla i poziva na uzbunu. |
| [Oštrelj](../scenes/ostrelj/Ambushes.js#L56), [Jablanica](../scenes/jablanica/Defenders.js#L156) | Oštrelj unapred postavlja zasedu i ima jasno uključivanje i gašenje upravljača. Jablanica popunjava ispražnjena mesta u utvrđenju, a predaja ima vlastiti tok. | Dokazati da isti izbor odluke radi uz fiksno mesto, pokretnu metu i ograničena kretanja u tvrđavi. |

### Provereni pristupi

| Pristup | Šta se preuzima |
|---|---|
| Bodovanje akcija, odnosno Utility AI | Filtrirati neizvodljive akcije, pa među dozvoljenim proceniti korist prema trenutnom stanju igre. Prednost dati stabilnoj odluci i uvesti prag za promenu, da vojnik ne menja pravac pri svakoj maloj promeni. [Kevin Dill, Dual-Utility Reasoning](https://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter03_Dual-Utility_Reasoning.pdf) · [Game AI Pro, Structural Architecture Tricks of the Trade](https://www.gameaipro.com/papers/structural-architecture-tricks-of-the-trade.html) |
| Planiranje u F.E.A.R. | Učiti iz odvajanja izbora namere, izvršenja i provere izvodljivosti na zahtev. F.E.A.R. planira akcije pojedinca, dok grupnu koordinaciju rešava posebnim slojem. Za ovih nekoliko akcija dovoljan je mali upravljač i postojeće stanje tela. [Jeff Orkin, Three States and a Plan](https://www.gamedevs.org/uploads/three-states-plan-ai-of-fear.pdf) |
| Halo 3, prioriteti i kapacitet zadatka | Scena opisuje šta treba postići, a grupa raspoređuje članove u granicama zadatka i raspoloživih mesta. Početna primena može da proširi postojeći `Squad` i ostane na jednom aktivnom zadatku po grupi. [Damian Isla, Building a Better Battle](https://www.gdcvault.com/play/497/Building-a-Better-Battle-HALO) · [Slajdovi o kapacitetu zadataka](https://aarmstrong.org/files/gdc2008/Building%20a%20Better%20Battle%20HALO%203%20AI%20Objectives.pdf#page=27) |
| Unreal, reakcije na događaje i traženje položaja | Značajan događaj ponovo otvara odluku. Kod izbora položaja prvo filtrirati po dostupnosti i udaljenosti, pa tek na malom broju kandidata proveriti vidljivost i tražiti put. Primeniti na postojeće `Streets`, `worldQueries` i zaklone igre. [Epic, Behavior Tree Overview](https://dev.epicgames.com/documentation/unreal-engine/behavior-tree-in-unreal-engine-overview?lang=en-US) · [Epic, Environment Query System](https://dev.epicgames.com/documentation/unreal-engine/environment-query-system-quick-start-in-unreal-engine?lang=en-US) |

### Predložena arhitektura

1. **Scena daje okvir.** Zadatak, dozvoljene zone i akcije, kandidate po timu, lokalne zaklone, vidljivost, proveru paljbe i rutu. Samo opaženi protivnik može biti meta. Poziciju iza prepreke vojnik zna samo kao vremenski označenu poslednju opaženu tačku ili kratkotrajnu dojavu. Dojava usmerava pažnju i kretanje. Pucanje traži sopstvenu važeću proveru.
2. **Upravljač bira nameru.** Hitno sklanjanje ima prioritet. Ostale dozvoljene odluke su ostanak, držanje zaklona, napredovanje, prelazak na novi položaj i potraga. Ostanak je valjana odluka kada nema bezbednog ili dostižnog mesta. Razlozi odluke mogu da se očitaju u probi. Aktivna namera dobija prednost pri sličnom rezultatu, uz neposredni prekid kad propadne ruta, nestane zaklon ili telo prestane da može da deluje.
3. **Telo izvršava.** Upravljač izdaje komandu pri izboru ili otkazivanju, a telo po postojećim pravilima animira i ažurira kretanje svakog koraka. Telo prijavljuje dolazak, blokadu, završetak ili nemogućnost pokretanja akcije. Jedan vlasnik komande isključuje sukobe između kretanja, pucanja i bacanja.
4. **Grupa raspoređuje.** Uzimaju se u obzir spremni saborci, njihova udaljenost i stanje, kao i opaženi protivnici i procenjena pouzdanost informacije. Prednost daje dozvolu za napredovanje samo uz prihvatljiv položaj. Kad je grupa slabija, prioritet je održiv zaklon. Povlačenje je dozvoljeno samo gde ga misija dopušta. Podrazumevane vrednosti početno su predlog i podešavaju se u imenovanom profilu scene, odvojeno od zdravlja, štete i preciznosti.
5. **Ograničen rad.** Razmak redovnih odluka i maksimum kandidata su imenovani parametri. Redovne provere rasporediti po stabilnom ID-u, a hitne signale obraditi u sledećem koraku simulacije. Indeks zaklona se gradi jednom po delu scene i osvežava kad se zaklon promeni. Ruta se traži po potrebi za vrh liste i ponovo koristi dok cilj, prepreke i verzija sveta važe. Baza odluka koristi simulacioni `dt`, tako da pauza zaustavlja i protok vremena u AI-ju.

### Faze i procena

| Faza | Koraci | Idealni radni dani, min / očekivano / max | Provera na kraju faze |
|---|---|---|---|
| Osnova | AI-01, AI-02, AI-03 | 2,5 / 4,5 / 7 | Isti ulaz daje iste odluke. Gubitak mete, smislen zaklon, put i njegovo oslobađanje su testirani bez grafike. |
| Drvar | AI-04, AI-05 | 2 / 4 / 6 | U kontrolisanom talasu vidi se sklanjanje, držanje kad je grupa slaba i napredovanje kad dobije prednost. |
| Primena u drugim igrama | AI-06, AI-07, AI-08 | 3 / 5,5 / 8,5 | Zajednički upravljač radi sa dinamičnim zaklonom, fiksnom zasedom, stražom i ograničenim kretanjem u tvrđavi. |
| **Ukupno** | **8 koraka** | **7,5 / 14 / 21,5** | [Mašinski raspored](plan-ai-vojnici.schedule.json) |

<a id="ai-01"></a>
### AI-01 · Ugovor i bazne situacije · 0.5 / 1 / 1.5 p · Implementacija

- U `core/gameplay/controllers` definiši zajednički oblik opažanja, naloga scene i komande telu. Ulazi su obični podaci i funkcije scene. Namera uključuje razlog i okidač. Za kretanje razdvoji direktan put, put sa tačkama i nedostižan cilj. Zajedničko mesto za provere zadrži u testovima, uz deterministički sat, izvor slučajnosti i male simulirane scene.
- Polazi od [arhitekture projekta](ARHITEKTURA.md#gradivni-blokovi), [PursuitAI ugovora](../core/gameplay/controllers/PursuitAI.js#L18) i [Streets.route](../core/gameplay/Streets.js#L50). Direktan put u `Streets` već znači prazan niz. Sačuvaj tu semantiku na granici.
- Završeno kad testovi pokriju direktnu putanju, zaobilazak i neuspeh, kad se fiksni i pokretni vojnik mogu opisati istim ugovorom i kad bazni set upravljača i scena prolazi.

<a id="ai-02"></a>
### AI-02 · Opažanje i stabilna odluka · 1 / 1.5 / 2.5 p · Implementacija

- Implementiraj malu tabelu važenja i ocene akcija u zajedničkom upravljaču. Reaguj na udar u zaklon, pogodak, gubitak mete i promenu zadatka. Pamti kopiju poslednje opažene tačke sa istekom. Poveži komande za mirovanje, zaklanjanje i prekid paljbe sa [CoverFighter](../core/gameplay/controllers/CoverFighter.js#L24) i [Defender](../core/gameplay/controllers/Defender.js#L25). Pucanje ponovo proverava metu i liniju nišana i poštuje nedostupnost municije ili punjenje tamo gde se stanje vodi u telu ili upravljaču.
- Razdvoji hitan prekid od redovne procene. Stabilna odluka ima minimalno trajanje i prag promene, uz prednost bezbednosti. Razdvoji opažanje, proveru nišana i dozvolu scene za pucanje.
- Završeno kad vojnik prekida paljbu na gubitak vida, traži poslednju poznatu tačku, reaguje na udar u zaklon i završava istim ishodom pri istom redosledu događaja. Proveri i da mala promena rezultata ne izaziva prebacivanje akcije u petlji.

<a id="ai-03"></a>
### AI-03 · Dostupan zaklon i život rezervacije · 1 / 2 / 3 p · Implementacija

- Prenesi korisna pravila iz [fightingPlace](../scenes/drvar/fightingPlace.js#L7) i [Squad](../core/gameplay/controllers/Assault.js#L24) u odvojeni izbor mesta sa stabilnim ID-em vlasnika. Filtriraj prema udaljenosti, zoni i kapacitetu. Proveri zaštitu u izabranom položaju i visini tela. Za pucanje odvojeno proveri vidljivost iz planiranog položaja. Traži rutu samo za najbolje preostale kandidate. Rezervaciju potvrdi uz prihvaćenu rutu i oslobodi po smrti, uklanjanju vojnika, dolasku na drugo mesto, nestanku zaklona ili odustajanju od blokirane rute. Trenutni zauzeti položaj ima svoju rezervaciju do napuštanja.
- Završeno kad dvojica ne mogu da zauzmu isto mesto, nedostižan prvi kandidat otvara sledeći, uklonjen zaklon obara rezervaciju, a u nedostatku mesta vojnik bezbedno ostaje ili bira dozvoljeni rezervni cilj. U testu proveri da rana filtracija i ponovna upotreba rute ograniče broj poziva.

<a id="ai-04"></a>
### AI-04 · Padobranci u Drvaru · 1 / 2 / 3 p · Implementacija

- Zadrži [sletanje i učitavanje animacija](../scenes/drvar/Main.js#L627). Posle sletanja upravljač može da promeni položaj, izgubi i ponovo nađe metu ili drži zaklon. Koristi [Streets](../core/gameplay/Streets.js#L33), postojeća mesta i provere scene. Sačuvaj ograničenje broja strelaca koji istovremeno otvaraju paljbu. Opažanje ili rezervacija položaja ne zavise od tog limita.
- Animacija bacanja i postojeći način trošenja granate ostaju akcija tela i scene. Proveri da se pri smeni namere svaka granata i svaki upravljač registruju tačno jednom. Ako vojnik pogine pre otpuštanja, granata ostaje neaktivna. Ako je već ispuštena, završava let po [postojećim pravilima](../core/gameplay/bodies/characters/GrenadeHand.js#L58).
- Završeno kad kontrolisana scena pokaže sletanje, prvo mesto, gubitak zaklona i prelazak na sledeće. Pokreni testove Drvara i probu istog talasa. Uporedi ulazne parametre talasa, postojeće limite paljbe, stanje bombi i početak olakšanja sa baznom verzijom.

<a id="ai-05"></a>
### AI-05 · Odnos snaga i raspored grupe · 1 / 2 / 3 p · Implementacija

- Primeni mali grupni sloj u Drvaru koristeći iskustvo iz [Squad](../core/gameplay/controllers/Assault.js#L24). Računaj spremnost grupe iz dostupnih članova i njihove sposobnosti da izvrše zadatak, a procenu protivnika iz svežih opažanja. Isti kontakt računa se jednom. Grupa deli približnu poziciju, starost informacije i zadatak. Scena ima konačnu reč o zoni i dopuštenom uzmicanju.
- Testiraj tri scenarija sa istim ukupnim brojem vojnika. Grupa u zaklonu održava položaj kad je slabija, grupa sa većom lokalnom spremnošću napreduje uz prohodan put, a zastarela ili neizvesna dojava ne naređuje juriš. Proveri da članovi ne ostavljaju svi svoje mesto u istom koraku. U probnom talasu proveri da Drvar i dalje može da se završi postojećim ciljem.

<a id="ai-06"></a>
### AI-06 · Kraljevo i dinamičan zaklon · 1 / 1.5 / 2.5 p · Implementacija

- Upotrebi zajedničke odluke i rezervacije za postojeće `Assault` i `Squad` u [Kraljevu](../scenes/kraljevo/Main.js#L134), bez menjanja uloge tenka, pravila linija i uslova pobede. Postojeće obaveštenje o uklanjanju džakova gasi mesto. Pomerena olupina menja informaciju o mestu i rutu prema njemu.
- Proveri testove [Assault](../tests/unit/core/assault.test.js) i [Kraljevo](../tests/unit/scenes/kraljevo/kraljevoAssault.test.js). Dodaj jednu stvarnu situaciju u kojoj tenk pomeri ili izgazi zaklon dok je rezervisan. Proveri da telo ne ostane usmereno na staru tačku i da izmena položaja ne stvori neprohodnu ili nevidljivu prepreku.

<a id="ai-07"></a>
### AI-07 · Fiksni položaji i straža · 1 / 2 / 3 p · Implementacija

- **Oštrelj.** U [Ambushes](../scenes/ostrelj/Ambushes.js#L69) primeni zajedničke odluke o meti i sklanjanju uz ograničenje na sopstveni položaj. Proveri da zaseda čeka okidač, gađa iz postojeće zone i prestaje da odlučuje po izbacivanju sa scene.
- **Jablanica.** Koristi zajednički izbor za popunu odobrenih slobodnih položaja iz [Defenders](../scenes/jablanica/Defenders.js#L156). Postojeći [InfantryFighter](../core3d/actor/characters/InfantryFighter.js#L136) i njegov izvršilac vode animaciju i pucanje. Proveri da ispražnjeno mesto popuni prethodno slobodan vojnik, a proceduralna predaja u [Garrison](../scenes/jablanica/Garrison.js#L2) i dalje nastupa po postojećim uslovima.
- **Crveni krst.** Ponovo upotrebi zajedničku memoriju i stabilan izbor mete gde je kompatibilan sa [PursuitAI](../core/gameplay/controllers/PursuitAI.js#L54). Testiraj postojeće skrivene mete, uzbunu, šunjanje i povratak stražara. Kad kompatibilnost zahteva drugačiji vid ili zvuk, zadrži profil koji to eksplicitno iskazuje u ugovoru.

<a id="ai-08"></a>
### AI-08 · Regresije i pravilo za naredne igre · 1 / 2 / 3 p · Implementacija

- Prođi potrošače promenjenih modula i upiši u [arhitekturu](ARHITEKTURA.md) kako scena daje opažanje, zadatak, rute i akcije tela. Za nove igre odluke o pešadiji idu kroz zajednički upravljač kad telo podržava njihove komande. Napiši koji adapter i profil koristi svaka uvedena scena. Postojeće 2D scene zadržavaju svoj tok. Proveri da zajedničke odluke rade sa ograničenim telom bez 3D geometrije, uz izmene ulaza koje taj žanr zahteva.
- Izvrši `npm test` i odgovarajuće probe iz [TESTING](TESTING.md#smoke-i-probe) za Drvar, Kraljevo, Oštrelj, Jablanicu i Crveni krst. U Drvaru upotrebi postojeći [bot](../scripts/bot/drvar.js) za reprodukciju istog talasa. Sačuvaj događaje i razloge odluka, krajnje stanje i eventualnu razliku u odnosu na bazu. Proveri restart, pauzu, smrt i izlazak iz scene sa aktivnim rezervacijama. Koristi determinističke funkcionalne provere i gornje granice broja upita iz ugovora.
- Završeno kad najmanje dva različita tipa tela u stvarnim igrama koriste zajedničku odluku i ostale uvedene scene prolaze vlastite provere. Dupli kod povuci tek kada nema potrošača. Zaključke zabeleži u matičnoj arhitekturi i testovima.

**Otvorene dizajnerske odluke.** Za početak padobranci mogu da traže drugi zaklon unutar postojeće zone, a branioci drže zadato mesto. Povlačenje van zone, autonomna predaja i glasovne komande su zasebne odluke o igri. Ako budu potrebne, otvaraju se njihovim planom. Prva verzija koristi postojeće rute i zaklone scena. Novi navmesh ili opšte planiranje niza akcija ima smisla ponovo razmotriti tek ako konkretna scena dokaže manjak postojećeg ugovora.

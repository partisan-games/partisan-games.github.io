# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [IGRE](IGRE.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| 1 | [AR-40](#ar-40) | Uvoz modela iz Telegram Desktop-a: prvo tipovi kojih nema u projektu, pa lakše alternative teškim FBX modelima | Claude | 🔄 In progress |
| 2 | [EN-03](#en-03) | Brže učitavanje: modeli olakšani i sabijeni, kadar najviše 100.000 trouglova, keš | Claude | 🔄 In progress |
| 3 | [EN-02](#en-02) | Modeli ostalih 3D igara iznad 5 MB učitavaju se po potrebi, i na sporoj vezi | Claude | 📋 TODO |
| 4 | [CK-08](#ck-08) | Provera stanja arhitekture i tehničkog duga | Claude | 📋 TODO |
| 5 | [IG-42](#ig-42) | Bihać Republic: avantura, igrač traži zasedanje AVNOJ-a, usput sreće Tita, završava u rekonstruisanoj dvorani | Claude | 📋 TODO |
| 6 | [IG-44](#ig-44) | Physics-vehicle postaje „Zaplenjeni Kübelwagen”: zaseda, pa poruka štabu pre isteka vremena | Claude | 📋 TODO |
| 7 | [IG-43](#ig-43) | Spomenici kao virtuelni muzej na otvorenom: raspored, novi spomenici, kretanje i pasoš posetioca | Claude | 📋 TODO |
| 8 | [IG-56](#ig-56) | Ratweek: jasan cilj, bodovanje i uputstvo igraču | Claude | 🔄 In progress |
| 9 | [AR-43](#ar-43) | Rajlovac: parkirani avioni istorijski tipovi sa tog aerodroma, različiti | Claude | 🔄 In progress |
| 10 | [IG-57](#ig-57) | Rajlovac: noćni prepad, paljenje aviona i povlačenje; samo postojeći asseti | Claude | 📋 TODO |
| 11 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |
| 12 | [AR-44](#ar-44) | Oklopni vozovi spremni za igru: kupole se okreću | Claude | 📋 TODO |

<a id="todo"></a>
## TODO

<a id="ar-40"></a>
### AR-40 · Uvoz modela iz Telegram Desktop-a

U [Telegram Desktop](C:/Users/d_pavlica/Downloads/Telegram%20Desktop) je stiglo mnogo modela, uglavnom STL za štampu 1:100 i 1:56. Uvoz ide po [OBRADA-3D](OBRADA-3D.md) (binarna pretraga, najviše 50.000 trouglova, Dunkelgrau za nemačka vozila, boja i oznake, izgled bez slike), a uvezena arhiva ide u Korpu.

- Ne uvozi se ponovo:
  - Odbijeno, deformisano i na 50.000 trouglova: Elefant, Horch 830 R, Steyr 250, Fiat 3000, Semovente M43, AS-42, AS43, Cingoletta L40, Dovunque 35 i blindirani, Lince, S-37, 3RO, Fiat 665NM Protetto, Renault ADR i oklopni ADR.
  - Preskočeno, van ratišta: Cromwell, Bison II, Karl-Gerät, Zaamurets (Prvi svetski rat), „Panzer IV 88 mm” (izmišljen), 3,7 cm TAK 1918 (Prvi svetski rat), KV-2, T-35, BT-5, IS-3, BA-6, BA-10.
- [x] Claude: iz arhive uvesti lakše modele Tigera I, Panthera i Kübelwagena kao dodatnu mogućnost uz teške FBX modele, ne kao zamenu (vlasnik), jedan po jedan. Tiger I: [tiger-i-e](../assets/models/tank/tiger-i-e/README.md), 209 KB. Panther: [panther-a-2](../assets/models/tank/panther-a-2/README.md), 167 KB. Kübelwagen s krovom: [kubelwagen-2](../assets/models/vehicle/car/kubelwagen-2/README.md), 94 KB, nije lakši od FBX-a (141 KB), ali je drugačiji (vlasnik).
  - Ne uvozi se (vlasnik): ostali modeli tipova koje imamo, posleratni (T-72, Centurion), piloti, sovjetski mitraljez i stanica.
- [x] Gotovo kad: Tiger I, Panther i Kübelwagen imaju lakši model ili su odbijeni sa razlogom.

<a id="en-03"></a>
### EN-03 · Brže učitavanje 3D scena

Sve 3D scene se predugo učitavaju, a na sporoj vezi igrač odustaje pre Starta. Cilj: svaka igra pre Starta učitava najviše 5 MB, a sve preko toga dinamički, u igri. Nijedan lik nema više od 10.000 trouglova, a cilj je i manje. Nijedan kadar ne sme da crta više od 100.000 trouglova odjednom, bar na mobilnim uređajima. Modele po potrebi vodi [EN-02](#en-02). [Crveni krst](../scenes/crveni-krst/Main.js) se ne optimizuje ni ovde ni u EN-02 (vlasnik).

Izmereno stanje po scenama, proverene mere i ono što se ne isplati su u [OPTIMIZACIJA](OPTIMIZACIJA.md#izmereno-u-scenama); svaka mera se meri pre i posle.

**Crtanje**, od najtežeg kadra:

- [ ] Claude: tehnike za daleke modele koje industrija koristi, uz 2D u 3D (vlasnik), popisane su i ocenjene u [Daleki modeli](OPTIMIZACIJA.md#daleki-modeli); ostaje da se za svaku primenjenu izmeri dobitak u trouglovima i uporede snimci, a mere upišu tamo. Stavke ispod su njeni prvi slučajevi.
- [ ] Claude: daleki likovi kao 2D slike okrenute ka kameri, kao padobranci u [Drvaru](../core3d/actor/soldiers/ParachutistSprite.js), a 3D model tek izbliza; slike se ne crtaju ručno, nego snimaju iz samog 3D modela iz nekoliko uglova, a prikazuje se ona najbliža uglu pod kojim ga igrač gleda (vlasnik); može biti najveća ušteda u scenama sa mnogo ljudi.
- [ ] Claude: tereni [Spomenika](../assets/models/nature/yu-crop-terrain/README.md) (50.302 trougla) i [Physics-vehicle](../assets/models/nature/wiki-terrain/README.md) (69.640) su preveliki (vlasnik) i spuštaju se pod 50.000 bez vidljive razlike u igri, npr. ređom mrežom gde je teren ravan ili delovima terena po daljini.
- [ ] Claude: `THREE.LOD` za daleke zgrade, vozila i avione gde kadar i dalje prelazi 100.000 trouglova, sa prostijim modelom ili slikom u daljini.

- [ ] Gotovo kad: `npm run load-size` pokazuje najviše 5 MB pre Starta za svaku igru sa naslovne osim Crvenog krsta, probe pokazuje najviše 100.000 trouglova u najtežem kadru svake 3D igre sa `--touch`, a scene i dalje izgledaju isto.

<a id="en-02"></a>
### EN-02 · Modeli po potrebi

Igre iznad 5 MB pre Starta čekaju i modele koji se vide tek kasnije. Animacije se ne odlažu dalje: posle Drvara, Oštrelja i Kraljeva ostale su samo male uštede (vlasnik).

- [ ] Claude: modeli po potrebi kroz [zajedničke delove](../core3d/assets/piecesOnDemand.js), kao u [Kraljevu](../scenes/kraljevo/Main.js), za ostale 3D igre iznad 5 MB, po pravilu vlasnika: pre Starta samo ono što je u magli vidljivo sa početnog mesta (u igri bez magle, u prvom kadru) i likovi i vozila koji su u borbi od početka, bez obzira na to da li objekat ima sudar, jer mu se sudar dodaje kad mu stigne model; odmah posle Starta ostatak u pozadini, od najbližeg igraču ka najdaljem, bez merenja brzine veze i bez zamenskog oblika.
- [ ] Gotovo kad: merenje pokazuje koliko je bajtova manje pre Starta u svakoj igri, a igra se igra dok ostatak stiže.

<a id="ck-08"></a>
### CK-08 · Arhitektura i tehnički dug

Pre novih igara, posle olakšanja i učitavanja po potrebi, jer ti poslovi menjaju zajednički kod koji se proverava.

- [ ] Claude: pregledati zajednički kod (`core/`, `core3d/`, `ui/`, `catalog/`) prema [ARHITEKTURA](ARHITEKTURA.md): da li se dokument i kod slažu, dupliran kod na tri i više mesta, mrtav kod, delovi koji rade dva posla, preskočeni ili zastareli testovi, izuzeci u ESLint-u.
- [ ] Claude: ono što jasno proizlazi iz pravila ispraviti odmah, sa testovima po [TESTING](TESTING.md); veće prepravke upisati kao zasebne stavke ovog plana, sa razlogom i cenom.
- [ ] Gotovo kad: ARHITEKTURA opisuje stvarni kod, `npm run verify` prolazi, a spisak preostalog duga je u planu.

<a id="ig-42"></a>
### IG-42 · Scena Bihać Republic

Scena iz grupe Others na naslovnoj ([scena](../scenes/bihac/), [kontekst](IGRE.md#bihać-republic)); vlasnik je odobrio obim ispod.

Zadatak: avantura u kojoj igrač po oslobođenom Bihaću traži gde se održava zasedanje AVNOJ-a; igra se završava kada uđe u dvoranu u kojoj je sednica, istorijski rekonstruisanu.

- [ ] Claude: igrač usput pita razne likove, koji ga upućuju dalje, i rešava sporedne zadatke; bez borbe.
- [ ] Claude: kurir zamoli igrača da odnese izveštaj u Vrhovni štab, gde igrač slučajno zatekne Tita, u izgledu „Komandant” iz [kataloga](http://localhost:8080/pages/catalog.html#3d/vojnici/partizani/drug-tito), bez maršalskih oznaka (maršal od 1943); Tito mu kaže gde je zasedanje, što je poslednji trag pre dvorane.
- [ ] Claude: dvorana Prvog zasedanja AVNOJ-a, 26–27. novembra 1942, po istorijskim fotografijama ([ISTORIJA](ISTORIJA.md#bihać-novembar-1942)): raspored, zastave, parole i portreti, delegati na klupama; ulazak u nju je pobeda.

<a id="ig-44"></a>
### IG-44 · Scena physics-vehicle

Scena iz grupe Others na naslovnoj ([scena](../scenes/physics-vehicle/)) postaje igra „Zaplenjeni Kübelwagen”: partizan vozi oteti nemački automobil preko brda i skakaonica i nosi poruku štabu pre isteka vremena.

- [ ] Claude: igra počinje animacijom zasede, kao uvod u [Oštrelju](../scenes/ostrelj/Main.js): nemački automobil nailazi na balvane preko puta i staje, a partizani ubijaju dvojicu nemačkih oficira koji izlaze iz njega; tek posle toga počinje igra. Uvod se može preskočiti od drugog igranja.
- [ ] Otvoreno (vlasnik): kako bi igrač kasnije mogao da pređe u oklopno vozilo; treba smisliti.
- [ ] Claude: put od polaska do štaba preko reljefa, sa skakaonicama, vremenom na ekranu, porazom kad vreme istekne i pobedom na cilju; mesto i godina iz [ISTORIJA](ISTORIJA.md), okvir u [IGRE](IGRE.md), tekstovi u [texts.js](../scenes/texts.js).
- [ ] Claude: igrač na početnom ekranu bira Kübelwagen, brži i lakši, ili oteti oklopni automobil [Sd.Kfz. 222](../assets/models/vehicle/armored-car/sdkfz-222/), sporiji i teži, ali otporniji na udarce; svako sa svojom brzinom i težinom u fizici.

<a id="ig-43"></a>
### IG-43 · Scena Spomenici

Scena iz grupe Others na naslovnoj ([scena](../scenes/spomeniks/)) postaje virtuelni muzej na otvorenom, u kom posetilac obilazi najpoznatije jugoslovenske spomenike. Vlasnik je odobrio raspored ispod.

**Prostor.** Scena već stoji na reljefu Jugoslavije ([yu-crop](../assets/images/heightmaps/yu-crop.png)), pa svaki spomenik stoji na svom približnom geografskom mestu, a razmak se sabija toliko da hod od jednog do drugog traje 20–40 s. Svaki spomenik ima svoj uređen plato sa ambijentom svog kraja; između njih vodi staza (pojas tla druge boje), sa putokazima i daljinom do sledećeg.

**Spomenici.** Već ih imamo pet ([Spomenik.js](../core3d/actor/buildings/Spomenik.js)); predlog su četiri nova:

| Spomenik | Mesto i godina | Ambijent platoa | Izrada |
|---|---|---|---|
| Kosmaj (imamo) | Kosmaj, 1971 | proplanak u listopadnoj šumi | — |
| Kadinjača (imamo) | kod Užica, 1979 | kamenita kosa, borovi | — |
| Podgarić (imamo) | Moslavačka gora, 1967 | livada na blagom brdu | — |
| Ilirska Bistrica (imamo) | Slovenija, 1965 | kraški kamen, suva trava | — |
| Kosovska Mitrovica (imamo) | Kosovo, 1973 | brdo iznad grada | — |
| Tjentište | dolina Sutjeske, 1971 | kanjon, Maglić u pozadini, bukova šuma | dva rasečena kamena bloka: prost model iz Blender skripta |
| Kozara (Mrakovica) | Kozara, 1972 | krug proplanka u gustoj šumi | prsten uspravnih stubova sa prorezima: prost |
| Kameni cvet | Jasenovac, 1966 | ravna livada uz Savu, vrbe, staza od železničkih pragova | ljuska cveta |
| Bubanj | Niš, 1963 | park sa stazom | tri pesnice |

**Kretanje.** Hod iz trećeg lica, kao sada, i trk; mapa muzeja (dugme) sa stanicama, na koju se klikne i posetilac se prebaci do platoa. Kada posetilac stigne na plato, kamera jednom kratko obiđe spomenik, pa vraća kontrolu.

**Elementi igre.** Pasoš posetioca: pečat za svaki obiđen spomenik (zadrška na platou), brojač „3/9” i završni ekran kad su svi obiđeni. Kartica na platou: ime, mesto, godina, autor i događaj kome je posvećen, iz [texts.js](../scenes/texts.js). Foto režim: bez interfejsa, slobodna kamera.

**Animacije i ambijent.** Zastave već vijore; dodati ptice nad šumom, oblake koji se kreću, maglu u dolinama i počasnu stražu na ulazu (postojeći pozdrav).

- [ ] Claude: tekstovi kartica i pečata po istorijskim izvorima ([ISTORIJA](ISTORIJA.md)) i podacima o spomenicima sa [mudroljub.github.io/spomeniks](https://mudroljub.github.io/spomeniks/); vlasnik ih pregleda kad scena bude gotova.
- [ ] Claude: podaci spomenika na jednom mestu (mesto na reljefu, plato, ambijent) u [Spomenik.js](../core3d/actor/buildings/Spomenik.js), raspored platoa i staza na reljefu, putokazi.
- [ ] Claude: novi spomenici Tjentište, Kozara, Kameni cvet i Bubanj, svaki kao model sa README-om i pričom u katalogu ([Spomenici](http://localhost:8080/pages/catalog.html#3d/scenografija/spomenici/spomenik-na-kosmaju)).
- [ ] Claude: mapa muzeja sa prelaskom do stanice, kratak obilazak kamerom, pasoš sa pečatima i završni ekran.
- [ ] Claude: ambijent svakog platoa (drveće, kamen, trava, magla) i animacije (ptice, oblaci, straža).
- [ ] Claude: dugme koje menja dan i noć; noću spomenike osvetljavaju reflektori odozdo, a nebo ima zvezde.

<a id="ig-56"></a>
### IG-56 · Ratweek: cilj, bodovi i uputstvo

Urađeno po odlukama u [IGRE](IGRE.md#operation-ratweek); ostaje provera u igri.

- [ ] Claude: provera u igri (na vlasnikov znak): izgled tla, tunela i oznake poena, i da li je voz u bekstvu stigljiv.
- [ ] Claude: završna animacija pobede (vlasnik): bombarder se okreće i odlazi ka bazi, a kamera ga snima iz različitih uglova, uz poruku da je misija uspešno obavljena i da se vraća u bazu; tekst ide u [texts.js](../scenes/texts.js) i vlasnik ga odobrava.
- [ ] Gotovo kad: vlasnik odigra let i potvrdi cilj, težinu i izgled.

<a id="ar-43"></a>
### AR-43 · Istorijski avioni na aerodromu u Rajlovcu

Postavljeno je 12 Do 17, tri Ju 87 kao približak neodređenom „Ju” i dva Fi 156 Storch kao približak kurirskim avionima; sedam nemačkih aviona koje je posada odbranila nisu mete. Podtipovi nisu potvrđeni ([izvori](ISTORIJA.md#rajlovac-1011-avgust-1943)). Ostaje provera izgleda u sceni, koja čeka odobrenje vlasnika za browser probe.

<a id="ig-57"></a>
**IG-57 · Predlog unapređenja Rajlovca**

Plan je proveravan uz `HEAD 7e297a30` i trenutne izmene u sceni i dokumentaciji. Igra zadržava 17 meta prema nemačkom izveštaju; sećanja navode veće, različite brojeve. Tok igre je predlog, ne dodatna tvrdnja o tačnom toku događaja. Okvir: približavanje kroz aktivne straže i reflektore, paljenje aviona zapaljivim flašama, pa povlačenje pre dolaska pojačanja. Posada aerodroma bila je upozorena, zato ovo nije neopaženo iznenađenje ([ISTORIJA](ISTORIJA.md#rajlovac-1011-avgust-1943)).

**Obim:** samo Rajlovac, njegov test i tekstovi. Koriste se isključivo modeli, slike, zvuci i efekti koji već postoje u projektu; nema novih ili prerađenih asseta, uvoza iz drugih izvora ni izmena zajedničkog koda. Ako nema postojećeg prikaza domobrana koji se može pouzdano tako prepoznati, ne preoblačiti nemačke/SS modele niti ih nazivati domobranima; prikaz straže ostaje opšti, a tekst navodi mešovitu posadu. Ne prikazivati nepoznatu tačnu trasu povlačenja ili vreme kao istorijsku činjenicu.

Procena: 3 / 5 / 7 idealnih radnih dana (jedan poen = jedan dan), jedna programska traka; redosled i obračun su u [rasporedu](PLAN.schedule.json).

### IG57-01 · Uklanjanje nepotvrđene odbrane · 0.5 / 1 / 1.5 p · Gameplay

**Šta:** U [sceni](../scenes/rajlovac/Main.js) ukloniti četiri naoružane kule, patrolni tenk i SS-specifične modele kao nepotvrđene prikaze odbrane aerodroma. Zadržati mali broj postojećih generičkih stražara, bez predstavljanja da je to istorijskih 690 ljudi. Za potvrđene reflektore i zapaljene stogove sena upotrebiti postojeći [model plasta sena](../assets/models/building/rural/haystack/README.md) i scenski kod za SpotLight i osvetljenost mete; ne prenositi na aerodrom karaulu iz Crvenog krsta. Ne menjati 17 ciljnih aviona ni njihovu približnu tipizaciju.

**Reference:** [Main.js:65](../scenes/rajlovac/Main.js), [Main.js:117](../scenes/rajlovac/Main.js), [Main.js:151](../scenes/rajlovac/Main.js), [ISTORIJA.md:138](ISTORIJA.md), [Rural.js:17](../core3d/actor/buildings/Rural.js), [CampEnvironment.js:115](../scenes/crveni-krst/CampEnvironment.js), [CampEnvironment.js:156](../scenes/crveni-krst/CampEnvironment.js).

**Gotovo kad:** Stražari, reflektori i zapaljeni stogovi rade u Rajlovcu; nema SS straže, kule koja puca ni tenkovske patrole; ESLint i `npm run check` prolaze.

**Zamke:** U pregledanim modelima nije nađen izričit model domobrana. Ne predstavljati nemačku uniformu kao domobransku; reflektorska karaula iz Crvenog krsta nije aerodromska građevina.

**Spoljašnje zavisnosti:** Nema. Ako nema odgovarajućeg već odobrenog prikaza domobrana, ostaviti ih samo u tekstualnom opisu mešovite posade.

### IG57-02 · Bacanje zapaljivih flaša · 1 / 1.5 / 2 p · Gameplay

**Šta:** Dodati bacanje ograničenog broja zapaljivih flaša na ciljane avione; pogodak uništava avion i pokreće postojeći plamen/dim, promašaj ne nanosi štetu. Puška ostaje za stražare. Prikaz flaše u 3D prilagoditi koristeći postojeću pripremljenu sliku; ne uvoziti 2D klasu projektila u 3D scenu i ne praviti nov model, zvuk ili zajedničku komponentu.

**Reference:** [ThrownMolotov.js:4](../scenes/belgrade/ThrownMolotov.js), [Main.js:307](../scenes/belgrade/Main.js), [BuildingModel.js:46](../core3d/actor/buildings/BuildingModel.js), [Rajlovac Main.js:100](../scenes/rajlovac/Main.js), [ISTORIJA.md:139](ISTORIJA.md).

**Gotovo kad:** Igrač može da nišani i baci postojeći Molotovljev prikaz; samo pogodak ciljanog aviona ga uništava i pali, a promašaj ne menja metu.

**Zamke:** Postojeća klasa leta Molotovljevog koktela pripada 2D sceni. Ne tvrditi da su podtipovi aviona ili broj flaša istorijski utvrđeni.

**Spoljašnje zavisnosti:** Nema.

### IG57-03 · Uzbuna i povlačenje · 1 / 1.5 / 2 p · Gameplay

**Šta:** Straže i reflektori deluju od početka. Kad se prvi avion zapali, pojačati uzbunu; kad se uništi poslednja od 17 meta, otvoriti izlaznu zonu i pokrenuti odbrojavanje do dolaska pojačanja. Igrač mora stići do izlaza pre isteka. Pobeda dolazi tek pri izlasku, poraz pri smrti ili isteku roka. Sat i odložene radnje vezati za vreme igre da pauza zaustavlja odbrojavanje; rok je sažimanje igre, ne tvrdnja o tačnom istorijskom vremenu.

**Reference:** [Main.js:158](../scenes/rajlovac/Main.js), [Main.js:164](../scenes/rajlovac/Main.js), [Main.js:431](../scenes/drvar/Main.js), [ARHITEKTURA.md:37](ARHITEKTURA.md), [ISTORIJA.md:140](ISTORIJA.md).

**Gotovo kad:** Igra ne daje pobedu samim uništenjem aviona; izlaz daje pobedu, a smrt ili istek roka poraz. Odbrojavanje miruje u pauzi, a zatvorena scena ne ostavlja odložene radnje.

**Zamke:** Izveštaji se razlikuju u vremenu trajanja napada, a tačna putanja izlaska nije utvrđena. Izlaz označiti kao cilj igre, ne kao preciznu rekonstrukciju trase.

**Spoljašnje zavisnosti:** Nema; pojačanje se prikazuje kroz pritisak i odbrojavanje, bez izmišljanja tipa vozila.

### IG57-04 · Testiranje i opis misije · 0.5 / 1 / 1.5 p · Gameplay

**Šta:** U `tests/unit/rajlovac.test.js` testirati ključni put igrača kroz prilaz, bacanje i paljenje mete, uzbunu, otvaranje izlaza, pobedu na izlasku i poraz smrću ili istekom roka; proveriti pauzu i gašenje scene. Ažurirati tekstove u `scenes/texts.js` i opis u [IGRE.md](IGRE.md#attack-on-rajlovac-airfield), uz razlikovanje nemačkog izveštaja od sećanja i nepotvrđenih pojedinosti.

**Reference:** [TESTING.md](TESTING.md#pisanje-unit-testova-testsunit), [ISTORIJA.md:135](ISTORIJA.md), [ISTORIJA.md:141](ISTORIJA.md), [IGRE.md:241](IGRE.md).

**Gotovo kad:** `node --import ./tests/unit/setup/register.js --test tests/unit/rajlovac.test.js`, `npx eslint scenes/rajlovac/Main.js tests/unit/rajlovac.test.js scenes/texts.js` i `npm run check` prolaze. Smoke/probe se ne pokreće bez odobrenja vlasnika.

**Zamke:** Testirati ishod koji igrač može da iskusi, ne trenutni tekst ili spisak modela; zameniti samo modele/slike na granici testa.

**Spoljašnje zavisnosti:** Browser provera nije uslov za završetak koda; ako vlasnik kasnije odobri probe, proveriti vidljivost reflektora, flaša, požara i izlazne zone u stvarnoj sceni.

<a id="ar-44"></a>
### AR-44 · Oklopni vozovi spremni za igru

Oklopni vozovi pucaju iz cevi kako sada stoje ([Train](../core3d/actor/derived/Train.js), `guns`); fali okretanje kupola (vlasnik: „kasnije”), jer su kupole i cevi srasle sa trupom.

- [ ] Claude: kupole i cevi oklopnog vagona, Panzerjäger-Triebwagena 51 i sovjetskog vagona izdvojiti u svoje delove sa osom okretanja i okretati ih, a tačke `guns` vezati za njih.
- [ ] Gotovo kad: u katalogu se kupole oklopnih vozova okreću, a topovi pucaju iz usta cevi u pravcu kupole.

<a id="tz-01"></a>
### TZ-01 · Merenje težine nivoa botom

Odloženo. Bot igra nivo stotinama puta kroz logiku igre, bez pregledača, sa dve-tri taktike prosečnog igrača, i vraća kratak zbir pobeda, vremena i gubitaka; nivo koji ispadne pretežak ili prelak dobija nove vrednosti i novo merenje. Igra se pokreće kao u unit testovima, sa `Math.random` sa semenom; zajednički tok nivoa i jedan ulaz po sceni prave se tek tada, koliko botu treba. Prvi nivo je [Kraljevo](IGRE.md#siege-of-kraljevo); pokretanje traži odobrenje vlasnika.

- [ ] Napisati bota i taktike za Kraljevo, pa za ostale igre.
- [ ] Uvesti podešavanje tri nivoa težine za sve igre: jedan modul sa tri nivoa kao množiocima štete, preciznosti i reakcije neprijatelja i zdravlja igrača, srednji je današnja igra, sačuvan u [podešavanjima](../ui/settings.js); svaka igra ga primenjuje na svoja tri-četiri mesta ([pravilo](ARHITEKTURA.md#obrasci-pri-nadogradnji)), a izbor na ekranu traži odobren tekst. Bot meri svaki nivo posebno.

## Ideje za kasnije

Ne rade se sada (vlasnik).

- Oznake kao dodaci koje vlasnik sam postavlja u katalogu, umesto da ih [glb-decals.py](../scripts/glb-decals.py) upeče u model, za vozila, avione i likove (vlasnik): [wearInsignia](../core3d/actor/characters/wearInsignia.js) se proširi na modele bez kostiju, oznake postanu dodaci sa klizačima kao kapa i ranac, upisi iz glb-decals.py se prebace na njih, a upečene oznake skinu iz modela; oko jednog dana.
- Nivoi sa diverzijama: miniranje pruge i dizanje voza u vazduh.

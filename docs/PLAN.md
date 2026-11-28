# PLAN

Trajni spisak otvorenih poslova i ideja; završene stavke se uklanjaju, ovaj dokument ostaje.

**Status:** 📋 TODO · 🔄 In progress · ⛔ Blocked.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| | **[Art](#art)** | | | |
| 1 | [AR-P20](#ar-p20) | Precrtavanje i dopuna stanja 2D vojnika po prioritetu | Codex | 🔄 In progress |
| | **[Igre i ideje](#igre)** | | | |
| 2 | [IG-18](#ig-18) | Otpisani kao arkadna pucačina kroz četiri beogradske ulice | Claude | 🔄 In progress |
| 3 | [IG-29](#ig-29) | Dovršiti logor Crveni krst u Escape Concentration Camp | Codex, Claude | 🔄 In progress |
| 4 | [CK-01](#ck-01) | Crveni krst: uskladiti vidljivog lika, telo i stopala | Claude | 🔄 In progress |
| 5 | [CK-02](#ck-02) | Crveni krst: prave animacije i prelazi | Claude | 🔄 In progress |
| 6 | [CK-06](#ck-06) | Crveni krst: zvuci po snegu i završna provera ambijenta | Claude | 🔄 In progress |
| 7 | [CK-07](#ck-07) | Crveni krst: pregled celog proboja i regresije | Claude | 📋 TODO |
| 8 | [IG-31](#ig-31) | Ratweek: proveriti brzinu prikaza terena u letu | Claude, Codex, vlasnik | 🔄 In progress |
| 9 | [IG-34](#ig-34) | Napraviti vernu scenu i igru opsade Kraljeva po dogovorenom scenariju | Vlasnik, Claude, Codex | 🔄 In progress |
| 10 | [IG-35](#ig-35) | Otkriti igre na telefonu posle merenja i optimizacije, kad su nivoi gotovi | Claude, vlasnik | 📋 TODO |
| 11 | [IG-38](#ig-38) | Ustanak: pogoci granate u strelca i zastavnika | Codex, Claude | 📋 TODO |
| 12 | [AK-01](#ak-01) | Akteri kao zajednički blokovi, bez dupliranja, u igrama i katalogu | Claude | 🔄 In progress |
| 13 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača | Claude | 📋 TODO |
| 14 | [EN-01](#en-01) | Engine: logika odvojena od prikaza, jedan izvor ulaza, toka nivoa i resursa, bez tehničkog duga | Claude | 🔄 In progress |

## Održavanje plana

Ovo je jedino mesto za otvorene poslove, nalaze, ideje i preostale preglede. Odložene ideje, bez reda u tabeli, stoje u [Idejama za kasnije](#ideje-za-kasnije). Nove oblasti dobijaju sekciju ovde, ne novi fajl plana ili TODO u matičnoj dokumentaciji. PLAN se čuva u gitu i ostaje i kada nema otvorenih stavki. Dokumentacija vodi ka sekcijama, da završetak stavke ne pokvari njene veze; sekcija koja ostane bez stavki briše se sa poslednjom, a veze ka njoj se preusmeravaju.

Po završetku ukloniti stavku i njene nepotrebne beleške. Korisne potvrđene odluke i ograničenja sačuvati u postojećem matičnom dokumentu, bez dnevnika rada; zatim popraviti preostale reference. ID-jeve stavki ne koristiti ponovo. Premeštanje stavke nije nova provera ni prihvatanje, a izbor ideje nije automatski nalog za izradu.

Važe [DOCS](DOCS.md), [ugovor arta](ART.md#obavezna-integracija) i [arhitektura](ARHITEKTURA.md). Izvršene dokaze i ograničenja čuva [TESTING](TESTING.md). Plan je za agente: u njemu nema vlasnikovih pregleda, jer vlasnik gleda tek na kraju; stavka se zatvara kad je agentov deo urađen i proveren (vlasnik, 2026-11-26). Ranije završene provere ne ponavljati zbog reorganizacije plana.

<a id="vlasnik"></a>
## Art

<a id="ar-p20"></a>
<a id="ak-01-2d-vojnici"></a>
### AR-P20 · Precrtavanje i dopuna stanja 2D vojnika

Redosled preostalih dorada, prvo sitni crteži kojima nedostaju osnovne radnje primerene ulozi. Mere su visine vidljive figure u izvornom crtežu.

| # | Vojnik / stavka kataloga | Frakcija | Razlog i sledeći zahvat | Status |
|---|---|---|---|---|
| 1 | [Podoficir](http://localhost:8080/pages/catalog.html#vojnici/advance-podoficir) | Nemci | 138 px. Dodati pogodak i pad uz očuvan hod i signalizaciju. | 📋 TODO |
| 2 | [Automatar iz Otpisanih](http://localhost:8080/pages/catalog.html#vojnici/otpisani-automatar) | Nemci | Ima mirovanje i napad. Dodati hod, pogodak i pad. | 📋 TODO |
| 3 | [Mitraljezac iza zaklona](http://localhost:8080/pages/catalog.html#vojnici/otpisani-mitraljezac) | Nemci | Katalog ima čučanj i provirivanje. Dodati paljbu, pogodak i pad. Kretanje prilagoditi ulozi. | 📋 TODO |
| 4 | [Partizanski zastavnik](http://localhost:8080/pages/catalog.html#vojnici/zastavnik) i [italijanski zastavnik](http://localhost:8080/pages/catalog.html#vojnici/zastavnik-italijanski) | Partizani, Italijani | Detaljno mirovanje prelazi na hod od 71–72 px. Ujednačiti mirovanje, hod, pogodak i pad. | 📋 TODO |
| 5 | [Partizanski puškomitraljezac](http://localhost:8080/pages/catalog.html#vojnici/partizanski-puskomitraljezac) | Partizani | 80 px. Pokreti postoje, pripremiti detaljniji zajednički atlas. | 📋 TODO |
| 6 | [Aerodromska posada](http://localhost:8080/pages/catalog.html#vojnici/aerodromska-posada) | Partizani | 82 px. Sačuvati mirovanje, kretanje, rad, pogodak i pad u detaljnijem crtežu. | 📋 TODO |
| 7 | [Nemački jurišnik](http://localhost:8080/pages/catalog.html#vojnici/jurisnik) | Nemci | Oko 95 px. Osnovne radnje postoje, podići kvalitet prema dorađenom strelcu iz iste igre. | 📋 TODO |
| 8 | [Četnik strelac](http://localhost:8080/pages/catalog.html#vojnici/cetnik-strelac), [jurišnik](http://localhost:8080/pages/catalog.html#vojnici/cetnik-jurisnik) i [mitraljezac](http://localhost:8080/pages/catalog.html#vojnici/cetnik-mitraljezac) | Četnici | 144 px. Dodati zaseban pogodak i proveriti detalje na standardnoj meri. | 📋 TODO |
| 9 | [Četnik spreda](http://localhost:8080/pages/catalog.html#vojnici/cetnik-u-rovu) | Četnici | 180 px. Proveriti kratak ciklus hoda i doslednost celog tela, zaklona i pada. | 📋 TODO |
| 10 | [Partizanski strelac iz Ustanka](http://localhost:8080/pages/catalog.html#vojnici/partizanski-strelac) | Partizani | Osnovni crtež je detaljan, pokreti koriste manje atlase. Ujednačiti izgled kroz sve radnje. | 📋 TODO |
| 11 | [Partizanska posada topa](http://localhost:8080/pages/catalog.html#vojnici/posada-topa) i [italijanska posada topa](http://localhost:8080/pages/catalog.html#vojnici/posada-topa-italijanska) | Partizani, Italijani | Detaljno mirovanje i manji crteži pada. Ujednačiti proporcije, kvalitet i tragove ranjavanja. | 📋 TODO |
| 12 | [Italijanski strelac](http://localhost:8080/pages/catalog.html#vojnici/italijanski-strelac) | Italijani | Mirovanje, napad, pogodak i pad postoje. Dodati hod za širu ponovnu upotrebu. | 📋 TODO |
| 13 | [Bombaš](http://localhost:8080/pages/catalog.html#vojnici/bombas) | Partizani | Oko 70 px, pogled odozgo. Radnje postoje. Proveriti čitljivost na kataloškom uvećanju pre odluke o precrtavanju. | 📋 TODO |
| 14 | [Nemački padobranac](http://localhost:8080/pages/catalog.html#vojnici/nemacki-padobranac) | Figura pod padobranom ima 180 px. Proveriti prelaz pri pogotku i sletanju i povezivanje s borcem na zemlji. | 📋 TODO |

Svaki nalaz pre dorade proveriti u tadašnjem kodu i atlasu. Završenu doradu ukloniti iz tabele. Dokaze provere i ograničenja čuvati u TESTING, a trajna pravila i izvore u ART.

Jedan odobren crtež, jedan skup animacija i jedan opis aktera za sve igre istog pogleda. [Kataloški prikaz 1:1](ART.md#razmera) svih 2D vojnika koristi 100 px/m, pa stojeći vojnik od 1,8 m zauzima 180 px. Veličinu atlasa biramo prema kadrovima u igrama. Niži ljudi, čučanj i figura iza zaklona zadržavaju stvarnu visinu poze. Za pogled odozgo meri projektovanu figuru i oslonac u tom pogledu.

Za svakog aktera odredi pogled i podržani raspon veličina prikaza prema [pravilu ponovne upotrebe](ART.md#razmera). Proveri probnu pozu na najmanjoj i najvećoj veličini pre pripreme animacija. Katalog i igre podrazumevano dele jedan atlas. Pojednostavljen prikaz za mali raspon uvodi se kada provera pokaže gubitak čitljivosti, uz zajedničku logiku, stanja i događaje animacije. Prvo uklanjamo suvišne margine i prazne ćelije. Manji izvoz zbog učitavanja ili memorije zasnivamo na merenju.

### Mogućnosti bez naloga za izradu

Olupina poljskog topa može postati zaseban rekvizit bojišta; još nije raspoređena kao takav rekvizit. Novi efekat vode traži posebno odgovarajuće rešenje, jer je prethodno proceduralno rešenje odbačeno. Rezervni vojnički listovi i sezonske pozadine nisu obaveza za povezivanje: koriste se tek kada ih izabrani akter ili nivo zatraži.

<a id="igre"></a>
## Igre i ideje

<a id="ig-18"></a>
### IG-18 · Otpisani kao arkadna pucačina

Odluke vlasnika i pravila igre su u [KONTEKST](KONTEKST.md#otpisani).

- [ ] Claude: pogledati u igri [T-34 Crvene armije](../scenes/otpisani/ReliefTank.js) (pucanje, eksplozije na Nemcima, prolaz) i doterati vreme dolaska.
- [ ] Claude: pogledati u igri pogodak [komandira u kupoli Panzera](../scenes/otpisani/CrossingTank.js) i završnu pozu preko ivice kupole dok tenk nastavlja da vozi.

<a id="ig-29"></a>
### IG-29 · Logor Crveni krst u Escape Concentration Camp

Radnja (vlasnik, 2026-11-24): proboj iz nemačkog logora Crveni krst u Nišu, 12. februara 1942; tekst misije i naslov kartice su upisani. Okvir je u [KONTEKST](KONTEKST.md#escape-concentration-camp).

Proboj je dogovoren i logoraši su spremni. Po odluci vlasnika od 2026-11-25, [3D logoraš](../scenes/crveni-krst/PrisonerAvatar.js) počinje sa već otetom puškom. Uvod objašnjava da je pre početka nivoa savladao stražara. Tasterom F preuzima [oružje ostalih savladanih stražara](../scenes/crveni-krst/CampWeapons.js). Izlazak iz lavirinta dovoljan je za pobedu. [Test nivoa](../tests/unit/fpsCamp.test.js) pokriva početnu pušku, preuzimanje oružja i pobedu dok su svi stražari na mapi živi.

Stražar prvi put uzvikne „Halt!“ kad primeti logoraša. Trenutak uzvika pokriva [test nivoa](../tests/unit/fpsCamp.test.js).

Držanje tastera C uključuje šunjanje uz Mixamo klip `Crouched Walking` koji je preuzeo vlasnik. Lik se spušta i korača sporije i tiše. Puni zakloni zaklanjaju pogled, kretanje izvan čučnja može privući pogled stražara, a snop reflektora vraća domet opažanja čučnutog lika. [Test nivoa](../tests/unit/fpsCamp.test.js) pokriva položaj kamere, ponašanje stražara i proveru snopa.

Preostali rad je razložen na [CK-01](#ck-01)–[CK-07](#ck-07), prema pregledu ispod. Pomeranje šake i nasumične poze nisu potvrda da je ceo pokret prirodan.

Prerada menja betonski ambijent u logor; sneg, noć i straže ostaju. Početni predlog baraka i kula u uglovima korigovati prema [istraženom stanju](ISTORIJA.md#crveni-krst-12-februar-1942), a ne predstaviti kao potvrđen tlocrt. Teksture i modele izrađuje Codex, bez privremenog crteža u nivou.

Priprema je urađena: [reference sa poreklom](references/ww2-yu/crveni-krst/README.md) i [smernice za modele i teksture](ART.md#crveni-krst-priprema-3d-ambijenta). Preradu voditi prema [dogovorenom rasporedu i pravilima prepreka](KONTEKST.md#escape-concentration-camp): lavirint ostaje, a prolazi dobijaju prostornu namenu.

Prvi [paket arta](../assets/models/building/crveni-krst/README.md) povezan je u [katalogu](../pages/catalog.html#scenografija-3d/sklop) i [igri](../index.html#crveni-krst). [Lokalni raspored](../scenes/crveni-krst/campLayout.js) čuva grananje i slepe prolaze oko ograđene zidane zgrade, sa jednim otvorenim dvorištem. [Sklop](../scenes/crveni-krst/CampEnvironment.js) povezuje žicu, pune zaklone, dvostruki obod, otvorenu izlaznu kapiju i dve kule sa reflektorima. Uslov pobede ostaje izlazak iz lavirinta, bez dodatnih obaveznih ciljeva.

Tehničke granice: zajednički `Maze` nije menjan. Mreža ima 8×8 polja razmaka 10 m, od kojih je osam rezervisano za objekat sa dvorištem; 56 prohodnih polja ostaje povezano. Početak (−35, −35), izlaz (35, 40) i prag pobede manji od 5 m su očuvani, kao i deset protivnika, dve prve pomoći i deset rekvizita. Žica blokira hod, a propušta pogled i metke za obe strane; zgrada, puni zakloni i rekviziti blokiraju i pogled i pogotke. Nitima i stubovima se dele instancirani sklopovi, dok puni zakloni ostaju obični mesh-evi zbog tragova pogodaka. [Ciljane provere](TESTING.md#crveni-krst--priprema-i-art) obuhvataju prohodnost, sudare, ponovni ulazak, pobedu bez ubijanja i oslobađanje novih resursa.

#### Kritički pregled umetnosti, animacije i prirodnosti

Pregledano 25. 11. 2026: radno stablo nad `efce37abab2afc3efba1365817a417b70abc795a`, sa lokalnim izmenama. Pregledani su kod, stvarni FBX pokreti i dva postojeća offline prikaza scenografije. **To nisu snimci nivoa**; slika kartice još prikazuje stari betonski lavirint. Browser nije pokretan: konačan kadar, deformacije u pokretu, čitljivost žice, osvetljenje i FPS ostaju za proveru u igri. [Dokazi i granice provere](TESTING.md#crveni-krst--priprema-i-art).

**Ocena:** zidana zgrada, žica i prigušena paleta daju smislenu osnovu, ali nivo još ima pokrete i ponašanje prototipa. Najpre rešiti položaj modela prema njegovom fizičkom telu, zatim radnje i odluke likova, pa završni izgled. Novi idle sam neće popraviti skretanje, preklapanje i izbor zaklona.

P1 je kvar položaja lika/igre; P2 potvrđen problem prirodnosti ili neispunjen likovni zahtev. „Proveriti” označava rizik ili predlog koji nije viđen u konačnom kadru.

| Nalaz | Dokaz i posledica | Korak |
|---|---|---|
| Proveriti · Stopala i kontakti pri prelazima | [Čučeći hod sada ostaje u mestu](../core3d/actor/derived/ww2/Prisoner.js), uz zajedničku osnovu sa pravim `Crouching Idle`. Preostaje provera deformisanih stopala i odnosa tela/modela uz prepreke i pri promeni stava; samo stabilan koren ne dokazuje oslonac. | CK-01 |
| P2 · Pogodak bez reakcije | Saborac spao ispod pola zdravlja stoji kao ranjen (`Injured Idle`), ali trenutne reakcije na preživljen pogodak nema; smrt je `Dying` i iz čučnja. Eventualno podizanje pri smrti treba pogledati u igri. | CK-02 |
| Proveriti · Dubina, pozadina i reflektori | U igri proveriti vezu [nove pozadine i tla](ART.md#crveni-krst-priprema-3d-ambijenta) sa mesečinom, kontaktom sa tlom i vidljivošću. Proveriti cenu dve postojeće mape senki reflektora. | CK-06 |
| P2 · Zvuk ne odgovara radnji | Igrač, saborci i straža koračaju po snegu, u čučnju tiše. Zvuka napora nema. | CK-06 |
| Proveriti · Borba i čitljivost cilja | [Straža je nasumičan sastav koji luta](../scenes/crveni-krst/Main.js#L95). Smireno osmatranje, uzbuna, težina sa početnom puškom i više rasporeda nisu provereni kao celina. Završna poruka naglašava ubijene, a cilj je bekstvo. Predlog promene teksta podleže postojećem UI pravilu. | CK-07 |

#### Zahtevi za animacije

**Mixamo model:** postojeći radnik/logoraš `resistance-fighter`, sa istim skeletom kao u [Worker-u](../core3d/actor/derived/ww2/Worker.js#L9). Slede **engleski pojmovi za pretragu i opis radnje**, ne potvrđeni tačni naslovi u Mixamo biblioteci.

| Red potrebe | Šta tražimo | Uslov izbora |
|---|---|---|
| Povezano u nivou; čeka vizuelnu proveru | [Crouching Idle](../assets/models/character/soldier/Crouching%20Idle.fbx) i [Crouch Idle](../assets/models/character/soldier/Crouch%20Idle.fbx) | Dva različita čučeća mirovanja, različiti početni izbori/faze/tempo i nezavisno menjanje tokom čekanja. Proveriti stopala i spoj petlje. |
| Povezano u nivou; čeka vizuelnu proveru | [Crouch Look Around Corner](../assets/models/character/soldier/Crouch%20Look%20Around%20Corner.fbx) | Osmatranje dok saborac miruje u zaklonu tokom zatišja, ne kao mirovanje na otvorenom. Nova vatra prekida osmatranje; fizičku blizinu ivice i položaj prema zaklonu još proveriti. |
| Povezano u nivou; čeka vizuelnu proveru | [Crouch To Stand](../assets/models/character/soldier/Crouch%20To%20Stand.fbx) i [Standing To Crouched](../assets/models/character/soldier/Standing%20To%20Crouched.fbx) | Ustajanje koristi aktivni deo snimka, frejmovi 24–71 pri 30 fps, a spuštanje ceo snimak od 0,63 s, koji počinje iz stava [Idle](../assets/models/character/soldier/Idle.fbx) i završava se u `Crouching Idle`. Saborac zastane tokom prelaza i tek uspravan trči. Visina tela prati napredak. |
| Dopuna po potrebi | **Turn Left / Right In Place**, **Crouch Turn Left / Right** | Za velike okrete u mestu, ako ograničena brzina okreta i postojeće animacije ne budu dovoljne. |
| Dopuna po potrebi | **Crouching Hit Reaction**, **Crouch Flinch / Cower / Cover Head** | Prvo probati postojeće reakcije; nova animacija samo za nepokriven pogodak/zaštitu od neposredne vatre. |

**Već imamo — prvo isprobati:** `Running`, `Walk`, `Crouched Walking`, `Crouched Run`, `Standing Idle`, `Warrior Idle`, `Hit Reaction`, `Reaction`, `Crouch Death`, `Death Crouching Headshot Front`, `Dying` i `Standing React Death Backward`. Osnovni trk i čučeći hod već se koriste; horizontalno pomeranje korena hoda je uklonjeno, preostaje provera stopala. `Crouched Run` je kandidat. Smrti proveriti prema stvarnom stavu i korenu, a headshot ne koristiti za svaku pogibiju. Za smirenu stražu prvo proveriti postojeći `Rifle Idle`.

**Predaja/prijem:** isti Mixamo skelet, dodatni FBX **Without Skin**, 30 fps; **In Place** gde postoji taj izbor. Sačuvati izvor, naziv i trim/postavke i proveriti pravo korišćenja. Mirovanja moraju imati prirodan spoj petlje; prelazi sačuvan pokret i završetak, bez prekratkog trimovanja. Prvo isprobati ceo model iz više uglova u katalogu: stopala, koren, početak i kraj. Naziv klipa i kompatibilne kosti sami nisu potvrda da pokret odgovara nivou.

#### Obim i način rada

Plan vodi poboljšanje IG-29; povezivanje dostavljenog idle-a je započeti deo, ostale faze ostaju otvorene. Ostaju lavirint i istorijske granice, početna puška sa prihvaćenim 2D crtežom, tri saborca sa čučnjem kao osnovom, mogućnost njihove pogibije i pobeda izlaskom igrača. Ne uvoditi obavezno spasavanje grupe, novu grafičku tehniku ili obavezno šunjanje. Ne praviti commit. Rad držati u nivou; potreban zahvat u zajednički prikaz prvo obrazložiti i proveriti ostale potrošače.

Codex sprovodi korake; vlasnik bira/preuzima Mixamo klipove kao do sada. Tehnički završetak znači provere navedene uz korak; izgled zahteva snimak/prolaz stvarne igre. Procene su početni grubi okvir celih koraka **min / verovatno / max**, u poenima jednog izvođača (**1 p ≈ idealan radni dan**), bez čekanja resursa i pregleda; nisu ažurna procena preostalog rada ni obećani rok. Pravi idle-i i prelazi su već povezani, pa novu procenu zasnovati na stvarno preostalim proverama i dopunama.

<a id="ck-01"></a>
#### CK-01 · Položaj i stopala · 0.5 / 1 / 1.5 p · Claude

**Izmereno (2026-11-27):** u mirovanjima i osvrtanju stopala se pomeraju najviše 0,7 cm. Ustajanje iz čučnja ima snimljen korak napred od 25 cm, a spuštanje korak nazad od 20 cm; telo saborca pravi oba koraka sa snimkom ([prikaz logoraša](../core3d/actor/derived/ww2/Prisoner.js), osim kroz zid), pa stopalo koje nosi težinu ostaje na mestu, a saborac posle ustajanja i spuštanja ostaje na svom mestu u grupi.

- [ ] Claude: u igri pogledati stopala pri prelazima i uz prepreke.

<a id="ck-02"></a>
#### CK-02 · Animacije i prelazi · 1 / 2 / 3 p · Claude

**Osnova je povezana:** dva stvarna čučeća mirovanja sa različitim fazama/tempom, osmatranje iz zaklona i prelaz ustajanja/spuštanja za svu trojicu. Radnje su u katalogu, po stavka za [Iliju](../pages/catalog.html#drugi-svetski-rat-3d/logoras-ilija), Petra i Jovana: čučanj i ustajanje kroz snimljeni prelaz, odmor i osmatranje. **Preostaje:** vizuelno proveriti celu sekvencu i proveriti da li postojeće reakcije pokrivaju pogodak; nove klipove vlasnik daje samo ako ne pokrivaju. Slučajan izbor sme birati samo stvarno dostupne radnje; opasnost i borba imaju prednost. **Gotovo kada:** 30 s čekanja i deset ponavljanja svakog prelaza, iz više uglova, bez skoka položaja i identičnog grupnog ritma; pogodak/smrt mogu prekinuti čekanje i prelaz. **Zavisnost:** CK-01.

<a id="ck-06"></a>
#### CK-06 · Ambijent i zvuk · Claude

- [x] Codex je dovršio [teren i pozadinu](ART.md#crveni-krst-priprema-3d-ambijenta). Gaženi prolazi, podnožja i panorama oboda povezani su u nivou. [Ciljane provere i offline poređenje](TESTING.md#crveni-krst--priprema-i-art).
- [ ] Claude dovršava zvučni deo. Koraci po snegu i zvuci napora prate radnju, uz razmak između glasova.
- [ ] U stvarnom rendereru proveriti početak, prolaze, dvorište i izlaz stojeći i u čučnju, uz čitljiv kontakt sa tlom, osvetljenost koja odgovara opažanju straže i cenu senki.


<a id="ck-07"></a>
#### CK-07 · Proboj kao celina · 0.5 / 1 / 2 p · Claude

**Rad:** posle obaveznih faza pregledati jedan ceo proboj i objediniti nalaze pre nove runde doterivanja. Na nekoliko ponovljivih rasporeda proveriti čekanje, hod, sprint, usko grlo, udaljenu vatru, ranjavanje/smrt, pauzu/nastavak i novi ulazak. **Gotovo kada:** jedan isti prolaz potvrđuje model/telo, sve radnje, grupu, čitljiv ambijent i prihvaćenu pušku; ciljani testovi i ESLint prolaze, FPS se meri u stvarnom rendereru. Pobeda je moguća bez ubijanja straže i bez svih saboraca. Nalaze vraćati u postojeće korake, ne u niz pojedinačnih ad hoc zahvata. **Zavisnost:** CK-01–06.

#### Redosled i zavisnosti

Preostali prolazi obuhvataju **osnovu i animacije** (CK-01, CK-02), **ambijent** (CK-06), pa **pregled celine** (CK-07). Dok se čeka preostali klip, nezavisna logika i ambijent mogu napredovati. Najveći rizici su različiti početni položaji pokreta i cena senki.

Raspored je ugrađen u postojeći plan da se poštuje pravilo jednog dokumenta:

```json
{"waves":[{"name":"Osnova i animacije","sequential":["CK-01","CK-02"]},{"name":"Ambijent","sequential":["CK-06"]},{"name":"Pregled celine","sequential":["CK-07"]}],"handoffs":[["CK-01","CK-02"],["CK-02","CK-07"],["CK-06","CK-07"]]}
```

**Otvoreno:** povezana mirovanja, osmatranje i prelazi čekaju vizuelni prijem i prikaz u katalogu. Dostupnost ostalih traženih radnji nije proverena u Mixamo biblioteci. Codex pre nove nabavke proverava postojeće reakcije, smrti i trčanja. Istorijske i već prihvaćene grafičke odluke ne otvarati ponovo radi ovog doterivanja.

<a id="ig-31"></a>
### IG-31 · Ratweek: teren duž pruge

Ratweek je operacija iz 1944 ([okvir](KONTEKST.md#ratweek)) i nivo o bombardovanju: igrač bira samo bombarder (vlasnik, 2026-11-26). Nivo treba da bude realističan (vlasnik, 2026-11-27): let prati prugu Beograd–Solun kroz dolinu Južne Morave, sa reljefom, rekom, prugom, naseljima i fabričkim postrojenjima. Deonica je složena po uzoru na dolinu, ne kao tačna karta ([istorijsko polazište](ISTORIJA.md#dolina-morave-septembar-1944--polazište-za-teren-ratweeka)).

Postojeći modeli: [pruga](../assets/models/railway/track/README.md), [most](../assets/models/railway/bridge/README.md), [lokomotiva](../assets/models/vehicle/train/locomotive/locomotive.glb), fabrika i protivavionska kula iz [buildingModels](../core3d/actor/buildings/buildingModels.js) i [kuće grada](../core3d/actor/buildings/TownHouse.js). Uzor za tlo iz vazduha: [gusti grad sa starog plana](../assets/images/background/grad.png); fotografije: [bombardovanja Kraljeva i Beograda 1944](references/ww2-yu/bombardovanje-1944/README.md).

Deonica je urađena ([podaci](../scenes/ratweek/route.js), [teren](../scenes/ratweek/landscape.js)): ravnica, klisura i ravnica, Morava koja vijuga i 12 mostova gde je pruga preseca, gradovi nalik Nišu i Leskovcu sa stanicom, sporednim kolosecima, vozovima i kućama crvenih krovova, fabrike iza gradova i kule kod gradova i mostova.

- [ ] Proveriti brzinu prikaza u letu nakon [optimizacije terena](ART.md#ratweek--teren-iz-vazduha). Tekstura i drveće su rasterećeni, a nišan direktno očitava visinu tla. Ciljani testovi su prošli. Ako i dalje koči, zabeležiti deonicu i izmeriti FPS pre nove izmene.

<a id="ig-34"></a>
### IG-34 · Scenario opsade Kraljeva

Dovršiti [Siege of Kraljevo](../scenes/3d-tank/Main.js) prema dogovorenom scenariju proboja do centra grada. Prvi raspored i uslovi pobede/poraza već su povezani; preostaju pregled i doterivanje scene, odgovarajući modeli i ponašanje prema opisu ispod.

Oslonci iz [okvira](KONTEKST.md#demolish-barricades): opsada je trajala od 9. do 31. oktobra 1941, a grad su zajedno opsedali partizani i četnici. Nemački garnizon branio se u gradu, a Nemci su od 15. do 20. oktobra u odmazdi streljali oko 2.000 stanovnika. U završnom napadu 31. oktobra dejstvovala su dva zaplenjena tenka, što se slavi kao Dan oklopnih jedinica. Igrač vozi [Hotchkiss H35](../core3d/actor/derived/Hotchkiss.js).

Odluka vlasnika (2026-11-25): igrač može da pobedi, a jedini uslov pobede je proboj nemačke odbrane. Odbrana je utvrđena i proboj je težak. Prvo se pravi verna scena, pa tek onda igra. Tok: drum od Čačka, prvi pojas je utvrđena Ratarska škola (rovovi, žica, mitraljezi), drugi pojas ulica sa barikadama, a pobeda je kad tenk stigne do centra grada. Tenk ruši mitraljeska gnezda, nemački top i barikade koji kose pešadiju; bombaške grupe idu uz njega, i ako svi pešaci izginu, proboj je propao (31. oktobra tenkovi su se povukli baš zato što su ostali bez pešadije). Igrač vozi jedini tenk. Prate ga tri partizana i dva četnika.

Teren i objekti po izvorima ([Opsada Kraljeva](https://sr.wikipedia.org/sr-el/Opsada_Kraljeva), [znaci.org](https://znaci.org/odrednica.php?slug=opsada-kraljeva-1941)):

- **Teren:** ravna dolina na ušću Ibra u Zapadnu Moravu. Ustanička artiljerija stajala je na Ružića brdu i u Sirči.
- **Pravac napada:** napadi su išli drumovima Čačak–Kraljevo i Raška–Kraljevo, a 31. oktobra istim pravcem, noću.
- **Nemačka uporišta:** Ratarska (poljoprivredna) škola na ulazu bila je jako uporište; tu je poginuo Bojović. Uporišta su bila i železnička radionica (Fabrika vagona) sa lokomotivskom halom, stanica i aerodrom.
- **Centar:** sud i Spomenik srpskim ratnicima na trgu, dokle su 31. oktobra stigli tenkovi i Uzelčeva Četa smrti.
- **Garnizon:** oko 3.000 Nemaca, sa tenkovima, teškom artiljerijom i avijacijom.
- **Ishod 31. oktobra:** tenkovi, praćeni bombaškim grupama, probili su se do centra, ali su se bez pešadije povukli.
- **Nema u izvorima:** bunkeri, rovovi, žica, mitraljeska gnezda i tačne ulice. Za njih proveriti izveštaje 717. divizije na znaci.org.

Prva scena (2026-11-25, [raspored](../scenes/3d-tank/kraljevo.js)): drum od Čačka, žica preko druma, rov od džakova sa dva mitraljeska gnezda, bunker i top. Uz drum je škola, zatim ulica sa dve barikade i kuća koja gori, pa kružni trg sa spomenikom Milutinu. Nemci drže položaje okrenuti ka drumu. Uz drum od Čačka do žice stoji drvored [lipa](../core3d/actor/nature/Tree.js) (2026-11-26). Kuće u ulici i oko trga imaju [precrtane fasade](ART.md#3d); Ratarska škola je „Gradska zgrada“ iz [kuća grada](../core3d/actor/buildings/TownHouse.js), a na trgu je [Spomenik srpskim ratnicima](../assets/models/building/monument/milutin.glb). Pobeda je kad tenk stigne do centra grada (trga), a poraz kad izginu svi saborci ili kad nemački topovi unište tenk (vlasnik, 2026-11-28: dva topa iza rova, sa obe strane druma, gađaju tenk; puške mu ne mogu ništa; tenk top uništava pogotkom ili gaženjem i prelazi preko olupine); vreme se ne meri, jer bitka može trajati i satima. Logika igre (vlasnik, 2026-11-25): tenk mora prvo da pripremi teren. Ukopani Nemci dobacuju dalje od saboraca (mitraljez 55 m, puška 45 m, saborci 40 m), a tenkovski top dalje od svih; ako tenk samo projuri, saborci uđu u vatru i uglavnom izginu, a ako prvo izdaleka gađa položaje, otvara im put ([vrednosti](../scenes/3d-tank/kraljevo.js)).


Nemačka odbrana pojačana je na 16 branilaca. Osam ih drži rov i prilaz Ratarskoj školi, po trojica brane ulične barikade, a dvojica ulaz na trg. Težinu proboja sa pojačanom odbranom treba proveriti u igri.

- [ ] Izmeriti težinu proboja [botom](#tz-01), sa taktikama „juri pravo na trg“, „zastani i gađaj svako gnezdo pa kreni“ i nešto između.

Scena treba više da liči na Kraljevo (vlasnik, 2026-11-27), prema [istraživanju](ISTORIJA.md#kraljevo-oktobar-1941--polazište-za-izgled-opsade-kraljeva): grad je u dolini na ušću Ibra u Zapadnu Moravu, a tenkovi su išli putem od Čačka do centra.

- [ ] [Dolina](../scenes/3d-tank/valley.js) ima vidljive planinske padine, Ružića brdo iza tenka, Moravu uz drum, Ibar iza trga i niske terase sa obe strane prilaza. Tenk prati reljef po terasama, a drum i trg ostaju prohodni. Pogledati iz tenka u igri i doterati boje i visine po potrebi.
- [ ] Codex: doraditi [sud na trgu](../scenes/3d-tank/kraljevo.js), naspram ulaza ulice: privremeno je to zgrada sa lučnim ulazom iz [gradskih kuća](../assets/models/building/town/building/preview.jpg), na kojoj treba bar ukloniti italijanski natpis pozorišta i uskladiti je sa međuratnom Srbijom (vlasnik, 2026-11-28).
- [x] Codex: pripremljena [olupina poljskog topa](../assets/models/weapon/cannon/field-gun-75-wreck.glb) iz [istog modela](../assets/models/weapon/cannon/field-gun-75.glb), sa istim ishodištem i cevi ka −Z. [Blender priprema](../scripts/build-field-gun-wreck.py) zadržava 4.768 trouglova, sa sedam primitiva i jednim materijalom. Uništen top zadržava poslednji smer nišanjenja, uz malo žarište i dim koji se ugasi za 2,4 s. [Katalog](../pages/catalog.html#artiljerija-3d/nemacki-top-kraljevo) prikazuje mirovanje, pucanje sa trzajem, pogodak, uništenje i zasebnu hladnu olupinu bez vatre i dima.
- [x] [Pogođen top](../assets/models/weapon/cannon/field-gun-75-hit.glb) dobija lokalnu garež i useke uz sačuvanu maslinastu boju. Olupina zadržava tragove na istim delovima, uz znatno više gareži i dodatna oštećenja. Katalog i scena koriste iste modele. [Blender priprema](../scripts/paint-field-gun-hit.py) zadržava ishodište, položaj cevi i 4.768 trouglova.

<a id="ig-35"></a>
### IG-35 · Igre na telefonu

Radi se na kraju, kad su nivoi gotovi (vlasnik, 2026-11-26). Na početnoj strani su sakrivene na telefonu (`hide-on-mobile` u [index.html](../index.html)): Ustanak, Crveni krst, Aerodrom, Tenkići i Do Trsta. FPS igre od 2026-11-26 imaju komande za dodir (prevlačenje za pogled, strelice, pucanje, a u Crvenom krstu još šunjanje i uzimanje oružja), pa ih koči još samo brzina. Pre svakog otključavanja izmeriti kadrove i broj poziva za crtanje u igri na usporenom procesoru (Chrome, 4× sporije).

- **Crveni krst i Aerodrom:** izmeriti; ako drže kadrove, otkriti ih na telefonu.
- **Tenkići:** i dvojica igraju na jednom telefonu, naizmenično istim komandama na dodir (vlasnik, 2026-11-26); proveriti da dugmad vode igrača koji je na potezu, pa otkriti oba načina.
- **Ustanak:** igra za dvojicu traži tastaturu; proveriti da li igra protiv računara ima sve komande na dodir, pa otkriti samo nju.
- **Do Trsta:** utvrditi zašto je sakrivena, pa rešiti uzrok.
- **Sve 3D igre:** na telefonu ograničiti gustinu piksela platna (na primer najviše 1.5), jer ekran od 3× crta devet puta više piksela.

<a id="ig-38"></a>
### IG-38 · Ustanak — pogoci u strelca i zastavnika

U [Ustanku](../scenes/ustanak/Main.js) granata može da pogodi i ubije strelca ili zastavnika na obe strane. Pogibija svakog od njih nanosi malu jednokratnu štetu minobacaču njegove strane. Pobedu u rundi i dalje određuje uništenje minobacača.

<a id="ak-01"></a>
## AK-01 · Akteri kao zajednički blokovi

Glavni akteri treba da budu zajednički blokovi koji rade u svim igrama i u katalogu, bez dupliranja (vlasnik, 2026-11-28). Pregled 2026-11-28: 2D igre uglavnom grade aktere od zajedničkih delova; problemi su u 3D igrama i Otpisanima. Svaki nalaz pre izmene proveriti u kodu; redom po uticaju:

- [ ] **Vojnik u Bici za Jablanicu:** udovi za pogodak od eksplozije i hod zarobljenika u [Defenders](../scenes/cannon/Defenders.js) su još vojnička logika u nivou. Urađeno 2026-11-28: [borac u utvrđenju](../core3d/actor/characters/InfantryFighter.js) je zajednički blok sa pričom u katalogu, a pad i polaganje palog na tlo dele ga sa posadom topa i minobacača ([fall](../core3d/actor/characters/fall.js)); [Gunner](../scenes/cannon/Gunner.js) ostaje pravilo nivoa.
- [ ] **Čučanj:** Drvar ima svoj [Posture i YardWalk](../scenes/drvar/yardCover.js), Crveni krst svoje [tastere](../scenes/crveni-krst/stealth.js), a biblioteka [Prisoner](../core/gameplay/bodies/characters/Prisoner.js) i [Posture](../core/gameplay/bodies/characters/Posture.js). Jedan čučanj na telu lika i jedna opcija na kontrolerima tastera. Već zajedničko (2026-11-28): telo lika sa klipom čučnja ima `crouched` i dugme u katalogu, a [prikaz lika](../core3d/actor/characters/CharacterModel.js) pušta čučanj kad stoji; Drvarov `YardComradeModel` to još ponavlja.
- [ ] **Podklase koje samo krpe biblioteku:** `YardComradeModel` ([Drvar](../scenes/drvar/Main.js)) i `CampGuard` ([stealth](../scenes/crveni-krst/stealth.js)) pretvoriti u opcije zajedničkih klasa. Urađeno 2026-11-28: `DrvarSoldier` je opcija `groundAt` [vojnika iz zaklona](../core/gameplay/bodies/soldiers/CoverSoldier.js), a `YardAttacker` opcija `clearShot` [borca iz zaklona](../core/gameplay/controllers/CoverFighter.js).
- [ ] **Pratioci:** [Escort](../core/gameplay/controllers/Escort.js), `CampCompanion` ([Crveni krst](../scenes/crveni-krst/EscapingPrisoners.js)) i [2D Escort](../scenes/to-trieste/Escort.js) dele formaciju i „bori se pa sustigni“; spojiti zajedničko.
- [ ] **Oružje u ruci preko sveta:** [WeaponView](../scenes/drvar/WeaponView.js) i prikaz u [Crvenom krstu](../scenes/crveni-krst/Main.js) dva puta grade istu scenu oružja; jedan core3d prikaz.
- [ ] **Vozila u Otpisanima:** [CrossingTank](../scenes/otpisani/CrossingTank.js), [CrossingArmoredCar](../scenes/otpisani/CrossingArmoredCar.js) i [ReliefTank](../scenes/otpisani/ReliefTank.js) ponavljaju kretanje, vidik i pucanje; jedno 2D vozilo u prolazu u core, sa pričom u katalogu. Zajednička provera vidika je od 2026-11-28 u [worldView](../core/actor/worldView.js).
- [ ] **Pravljenje neprijatelja po vrsti:** [Franjo Kluz](../scenes/franjo-kluz/Main.js) i [Do Trsta](../scenes/to-trieste/Main.js) prave iste avione (Ju 87, He 111, Bf 109) i nosače topova po vrsti, svako sa svojim opcijama; izgledi tenkova su od 2026-11-28 svi u [tankLooks](../core/actor/tankLooks.js), i partizanski. Ponavlja se tek na dva mesta, pa zajednička funkcija „vrsta → telo i prikaz“ čeka treću igru koja zatraži iste neprijatelje.
- [ ] **Sitniji delovi u nivoima:** granata i tragovi u [Jablanici](../scenes/cannon/Tracers.js), kolona u [Drvaru](../scenes/drvar/ReliefColumn.js), putnici u [Čamcu](../scenes/camac/Passengers.js), mina u [Krupnju](../scenes/bunker/Mina.js), lokomotiva mimo [Train](../core3d/actor/derived/Train.js).
- [ ] **Katalog:** priču nemaju 2D mitraljezac, morska mina i bomba, 3D tenk Kraljeva sa topom, Humvee, Rifleman, Avatar, PartisanAim i Corpses.
- [ ] **Težina iz jednog izvora:** da bi [tri nivoa težine](#tz-01) bila moguća, sve igre treba da čitaju štetu, preciznost i brzinu reakcije neprijatelja i zdravlje igrača iz jednog izvora; danas zajedničku štetu neprijatelja iz [damage.js](../core/gameplay/damage.js) koriste samo 3 igre. Podešavanje se čuva kao tema prozora u [styles.js](../ui/styles.js) i menja samo te vrednosti, ne raspored nivoa.

<a id="tz-01"></a>
## TZ-01 · Merenje težine nivoa botom

Zajednički alat za razne igre (vlasnik, 2026-11-28): bot igra nivo stotinama puta kroz logiku igre, bez pregledača, sa dve-tri taktike prosečnog igrača za taj nivo, i beleži procenat pobeda, vreme i gubitke. Ako i najbolja taktika retko pobeđuje, nivo je pretežak, a ako i najgora lako pobeđuje, prelak. Cilj je da se isprobaju sve igre i da se težina koriguje po potrebi: nivo koji ispadne pretežak ili prelak dobija izmenu vrednosti (domet, šteta, broj neprijatelja) i novo merenje, dok ne bude u meri. Strategija uz uštedu tokena: jedno zajedničko pokretanje bez pregledača igra nivo ubrzano i vraća samo kratak zbir (pobede, vreme, gubici), a taktike nivoa su po nekoliko redova; agent čita samo zbir, ne tok igre. Tokeni idu samo na pisanje taktika (oko 30–60 hiljada za prvi nivo, manje za sledeće), igranje je lokalno. Prvi nivo je [Kraljevo](#ig-34).


- [ ] Uvesti podešavanje tri nivoa težine za sve igre (vlasnik, 2026-11-28), sa jednim izvorom vrednosti po igri; bot meri svaki nivo težine posebno. Preduslov je [težina iz jednog izvora](#ak-01).

<a id="en-01"></a>
## EN-01 · Arhitektura engine-a

Kritički pregled 2026-11-28 (vlasnik: pre popravki). Nalaze pre izmene proveriti u kodu; redom po uticaju. Isti kadar i slučajnost sa semenom su preduslov za [bota](#tz-01) i [težinu iz jednog izvora](#ak-01).

- [ ] **Isti kadar na svakom ekranu** (vlasnik, 2026-11-28: igra treba da izgleda što sličnije na svakom ekranu i da bude igriva i na telefonu). Danas 2D igre (Do Trsta, Franjo Kluz, Ustanak, Vis, Čamac, Neretva) računaju razmake, brzine i bojište iz veličine prozora ([canvas2d](../core/io/canvas2d.js)), pa se težina menja sa ekranom, a bot nema prozor; uzor je [Otpisani](../scenes/otpisani/Panorama.js), koji panoramu i vojnike razvlači na visinu ekrana. Pravilo za sve 2D igre:
  - Svaka igra kaže koji deo sveta uvek mora da se vidi, širinu i visinu u metrima; taj deo se uveća ili smanji da stane ceo na ekran, a ostatak ekrana pokazuje još sveta okolo (na širem ekranu levo i desno, na uspravnom više neba i zemlje). Igre sa bojištem na ekranu (Ustanak, Vis) traže celo bojište; igre kroz nivo (Do Trsta, Franjo Kluz, Čamac) deo puta, a višak sa strane popuni teren.
  - Pravila su u metrima: razmaci, brzine, domet i bojište ne zavise od ekrana. Zajednička mera je [viewport](../core/io/canvas2d.js): 2D scena traži svoj deo sveta (`view`), a ostatak uklapa sama; igra koja ga ne traži crta se kao ranije. Urađeno 2026-11-28 za Do Trsta, Ustanak, Vis, Franju Kluza, Čamac, Neretvu i Krupanj: prozor širok 1920 px prikazuje ih kao ranije, uži ih smanjuje; razmaci, polazna visina, kanal, red rovova i broj prepreka više ne zavise od ekrana, a klik se preračunava u tačke sveta. Otpisani i Tenkići su već bili srazmerni ekranu. Ostaje: manji kadar na telefonu i poruka da se telefon okrene, i pregled svake igre u pregledaču (na višem ekranu od traženog dela, Čamac pokazuje vodu van kanala).
  - Na telefonu traženi deo sme biti manji, da vojnici budu krupniji, ali uvek veći od dometa neprijatelja koji pucaju na igrača; u Ustanku celo bojište mora da stane. Vojnik ne sme biti manji od oko 30 px. Mesto za dugmad za dodir u donjim uglovima ostaje van traženog dela. Uspravan telefon za igre koje traže širinu dobija poruku da se telefon okrene.
  - Crteži se uvećavaju preko izvorne veličine samo na velikim ekranima (1440 px visine za trećinu, 4K duplo), što je prihvatljivo uz blago omekšavanje dok ne bude većeg arta; dugmad i natpisi ostaju vezani za ekran.
  - Rizik: menja se izgled svih 2D igara, a agent ga ne vidi bez pregledača; posle svake igre pogledati je ili odobriti snimke ekrana.
- [ ] **Scena ne može bez stranice:** [Scene](../core/Scene.js) u konstruktoru pravi UI, zvuk i platno, a petlja meša simulaciju i crtanje; [GameLoop](../core/GameLoop.js) je vezan za `requestAnimationFrame`. Za [bota](#tz-01) to nije prepreka: igra se pokreće u istom okruženju kao unit testovi (happy-dom sa [podešavanjem](../tests/unit/setup/register.js), lažni kadrovi iz [frames](../tests/unit/helpers/frames.js), platno bez crtanja), a pravila više ne zavise od veličine ekrana. Odvajanje simulacije od prikaza ostaje čišćenje bez žurbe, kad neka igra zatraži.
- [ ] **Slučajnost bez semena:** 31 fajl u `core/gameplay` zove `Math.random` direktno. Za ponovljiva merenja nije potrebno menjati tih 31 fajl: [bot](#tz-01) za vreme igranja zamenjuje `Math.random` generatorom sa semenom, kao što testovi već rade. Pravila iz `core3d/actor` (npr. [EnemyGun](../core3d/actor/artillery/EnemyGun.js)) preneti u `core/gameplay`, a pogotke tražiti kroz upit sveta, kad bot dođe do 3D igara.
- [ ] **Tok nivoa četiri puta:** Čamac, Otpisani, Franjo Kluz, Tenkići i Ustanak svaki na svoj način vode etape i runde, neki sa stanjem na nivou modula koje preživi „Igraj ponovo“; zajednički tok etapa u sesiji i spisak uslova pobede i poraza koje proverava osnovna scena.
- [ ] **Teksture:** oko 20 zasebnih `TextureLoader`-a i keševa po modulima, a gašenje igre briše sve teksture, pa postoji zakrpa „revived“ u [Scene3D](../core/Scene3D.js); jedan keš sa brojanjem korišćenja.
- [ ] **Dva ulaza:** globalni [keyboard](../core/io/Keyboard.js) i `Input` po sceni, gašenje ručno; jedan ulaz po sceni u njenom opsegu i komande koje bot može da zada.
- [ ] **Sitnije:** podrazumevani naslov pobede „Pobeda!“ u engleskom UI-ju ([UI](../ui/UI.js)) traži odobren tekst; scene kataloga grade ceo UI igre. Urađeno 2026-11-28: spiner bez three.js, jedan `clamp`, uklonjeni mrtvi `belongsTo` i metode starog [GameObject2D](../core/actor/GameObject2D.js), osnovna scena više ne učitava 2D slike za 3D igre, poruka traje vreme igre, scena dobija opcije po imenu, tragovi gusenica i svetlo munje vezani za svoju igru, engleski nazivi (`play-again`, `canvas-2d`, `canvas-3d`, nebo `light`/`deepBlue`/`dusk`/`night`).

## Ideje za kasnije

- **Čamac:** dodatni desanti na Brač, Mljet i Korčulu ([kontekst](KONTEKST.md#čamac)), uz istorijsku proveru.
- **Battle for Jablanica:** kampanja kroz Prozor, Ramu i Jablanicu, možda i zasedu kod Drežnice, sa kolonom kamiona koja se probija putem uz reku; svaka etapa sa svojim događajem ([istorijske granice](ISTORIJA.md#neretva-februar-1943--napadi-na-italijanske-garnizone-igra-battle-for-jablanica)).

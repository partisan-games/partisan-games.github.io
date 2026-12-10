# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [IGRE](IGRE.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| 1 | [EN-03](#en-03) | Brže učitavanje: modeli olakšani i sabijeni, kadar najviše 100.000 trouglova, keš | Claude | 🔄 In progress |
| 2 | [EN-02](#en-02) | Modeli ostalih 3D igara iznad 5 MB učitavaju se po potrebi, i na sporoj vezi | Claude | 📋 TODO |
| 3 | [CK-08](#ck-08) | Provera stanja arhitekture i tehničkog duga | Claude | 📋 TODO |
| 4 | [IG-42](#ig-42) | Bihać Republic: avantura, igrač traži zasedanje AVNOJ-a, usput sreće Tita, završava u rekonstruisanoj dvorani | Claude | 📋 TODO |
| 5 | [IG-44](#ig-44) | Physics-vehicle postaje „Zaplenjeni Kübelwagen”: zaseda, pa poruka štabu pre isteka vremena | Claude | 📋 TODO |
| 6 | [IG-43](#ig-43) | Spomenici kao virtuelni muzej na otvorenom: raspored, novi spomenici, kretanje i pasoš posetioca | Claude | 📋 TODO |
| 7 | [IG-56](#ig-56) | Ratweek: jasan cilj, bodovanje i uputstvo igraču | Claude | 🔄 In progress |
| 8 | [AR-43](#ar-43) | Rajlovac: parkirani avioni istorijski tipovi sa tog aerodroma, različiti | Claude | 🔄 In progress |
| 9 | [IG-57](#ig-57) | Rajlovac: noćni prepad, paljenje aviona i povlačenje; samo postojeći asseti | Claude | 🔄 In progress |
| 10 | [AR-44](#ar-44) | Oklopni vozovi spremni za igru: kupole se okreću | Claude | 📋 TODO |
| 11 | [AR-45](#ar-45) | Vozila i avioni: merenje, predlozi ušteda (optimizacija, deljeni delovi) i tehnika za igru (kupola, točkovi, gusenice), ponašanje tenka-neprijatelja, uzorak na jednom tenku | Claude | 📋 TODO |
| 12 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

<a id="todo"></a>
## TODO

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

Postavljeno je 12 Do 17, tri Ju 87 kao približak neodređenom „Ju” i dva Fi 156 Storch kao približak kurirskim avionima; sedam nemačkih aviona koje je posada odbranila nisu mete. Podtipovi nisu potvrđeni ([izvori](ISTORIJA.md#rajlovac-1011-avgust-1943)). Avioni su sada razuđeni uz rubove i postavljeni prema lokalnoj visini tla. To je približan raspored jer izvor ne potvrđuje tačne lokacije; ova postavka još nije vizuelno proverena, a konačnu potvrdu daje vlasnik u igri.

<a id="ig-57"></a>
**IG-57 · Predlog unapređenja Rajlovca**

Plan je proveravan uz `HEAD 51fbb01d` i trenutne izmene u sceni, prikazu iz prvog lica i dokumentaciji. Igra zadržava 17 meta prema nemačkom izveštaju; sećanja navode veće, različite brojeve. Tok igre je predlog, ne dodatna tvrdnja o tačnom toku događaja. Okvir: prilazak kroz straže, Molotovi pale avione, a prvi pucanj ili prasak pokreće uzbunu, reflektore i juriš stražara pre povlačenja pred pojačanjem. Posada aerodroma bila je upozorena, zato ovo nije neopaženo iznenađenje ([ISTORIJA](ISTORIJA.md#rajlovac-1011-avgust-1943)).

**Obim:** samo Rajlovac, njegovi testovi i opis misije. Koriste se isključivo modeli, slike, zvuci i efekti koji već postoje u projektu; nema novih ili prerađenih asseta ni uvoza iz drugih izvora. Izričito zatražene izmene zajedničkog [Scene.js](../core/Scene.js) zaključavaju miš iz početnog klika pre čekanja. Rajlovac koristi četiri obična strelca, ne SS-ovog mitraljesca; ne prikazivati nepoznatu tačnu trasu povlačenja ili vreme kao istorijsku činjenicu.

Procena preostalog rada: 4.5 / 7 / 9.5 idealnih radnih dana (jedan poen = jedan dan), jedna programska traka; redosled i obračun su u [rasporedu](PLAN.schedule.json).

### IG57-07 · Čitljiva noćna scena · 1 / 1.5 / 2 p · Gameplay

**Šta:** Podesiti svetlo i noćnu atmosferu u [sceni](../scenes/rajlovac/Main.js) tako da igrač, teren i avioni mogu da se vide dok nivo i dalje jasno izgleda kao noć. Koristiti postojeće svetlo i materijale; ne dodavati art.

**Reference:** [Main.js](../scenes/rajlovac/Main.js), [terrain.js](../scenes/rajlovac/terrain.js).

**Gotovo kad:** Avioni i prepreke se razaznaju pri igranju, a scena zadržava noćni izgled; misija ostaje bez izmišljenih istorijskih tvrdnji.

**Zamke:** Ne osvetliti scenu toliko da izgubi noćni izgled; stvarnu vizuelnu potvrdu tražiti od vlasnika.

**Spoljašnje zavisnosti:** Za vizuelnu proveru u pregledaču potrebno je odobrenje vlasnika.

### IG57-08 · Automatska puška · 1 / 1.5 / 2 p · Gameplay

**Šta:** Igrač nosi automatsku pušku i puca brže, bez pauze između pojedinačnih metaka; zastaje samo za punjenje. Puška u prvom licu je statična slika njenog 3D modela, kao u Oštrelju.

**Reference:** [Main.js](../scenes/rajlovac/Main.js), [Oštrelj](../scenes/ostrelj/Main.js).

**Gotovo kad:** Držanjem pucanja puca se u nizu, prekida samo punjenje, a slika puške odgovara njenom 3D modelu.

**Zamke:** Puška se bira iz [izvora](ISTORIJA.md#rajlovac-1011-avgust-1943), ne nasumično; brzina paljbe u `dt`, ne po frejmu.

### IG57-09 · Saborci · 2 / 3 / 4 p · Gameplay

**Šta:** Igrača prate saborci, kao u Kraljevu i Crvenom krstu. Do prvog napada se šunjaju; posle njega pale avione i bore se sa stražarima.

**Reference:** [Kraljevo](../scenes/kraljevo/Main.js), [Crveni krst](../scenes/crveni-krst/Main.js), [Main.js](../scenes/rajlovac/Main.js).

**Gotovo kad:** Saborci prate igrača neprimećeni do prvog napada, zatim sami pale avione i pucaju na stražare.

**Zamke:** Ne preuzeti igračev pogodak aviona kao njihov; ponašanje sabraća iz Kraljeva i Crvenog krsta deliti samo ako se ponovi treći put.

### IG57-04 · Testovi u pripremi komita · 0.5 / 1 / 1.5 p · Gameplay

**Šta:** U pripremi komita pokrenuti postojeće testove: [rajlovac.test.js](../tests/unit/rajlovac.test.js) pokriva prilaz, bacanje i paljenje mete, zalihu i ponovljeno bacanje, zvuk, uzbunu, izlaz i ishode; [fpsRenderer.test.js](../tests/unit/fpsRenderer.test.js) proverava da se puška i nišan učitaju pre crtanja; [Scena3D.test.js](../tests/unit/Scena3D.test.js) proverava da igra čeka slike prvog lica pre prikaza Starta; [Scene.test.js](../tests/unit/Scene.test.js) proverava pointer lock pri početnom kliku. Zatim pokrenuti `npm run check`. Opis misije je ažuriran u [IGRE.md](IGRE.md#attack-on-rajlovac-airfield).

**Reference:** [TESTING.md](TESTING.md#pisanje-unit-testova-testsunit), [ISTORIJA.md:135](ISTORIJA.md), [ISTORIJA.md:141](ISTORIJA.md), [IGRE.md:241](IGRE.md).

**Gotovo kad:** `node --import ./tests/unit/setup/register.js --test tests/unit/rajlovac.test.js tests/unit/fpsRenderer.test.js tests/unit/Scena3D.test.js tests/unit/Scene.test.js` i `npm run check` prolaze. Smoke/probe se ne pokreće bez odobrenja vlasnika.

**Zamke:** Testirati ishod koji igrač može da iskusi, ne trenutni tekst ili spisak modela; zameniti samo modele/slike na granici testa.

**Spoljašnje zavisnosti:** Testove i `npm run check` pokrenuti u pripremi komita prema [pravilima rada](DOCS.md#rad-agenata). Vizuelnu proveru reflektora, flaša, požara i izlazne zone u pregledaču pokrenuti samo uz odobrenje vlasnika.

<a id="ar-44"></a>
### AR-44 · Oklopni vozovi spremni za igru

Oklopni vozovi pucaju iz cevi kako sada stoje ([Train](../core3d/actor/derived/Train.js), `guns`); fali okretanje kupola (vlasnik: „kasnije”), jer su kupole i cevi srasle sa trupom.

- [ ] Claude: kupole i cevi oklopnog vagona, Panzerjäger-Triebwagena 51 i sovjetskog vagona izdvojiti u svoje delove sa osom okretanja i okretati ih, a tačke `guns` vezati za njih.
  - Prvo: prednja kupola oklopnog vagona (armored-wagon), samo rotacija oko vertikalne ose (yaw), bez pitch-a.
  - Model je jedan spojen mesh (hull + Markings); kupola nije zaseban connected component, pa treba ručno odvajanje u Blenderu (Box Select na kupoli → Separate) ili skripta po bounding box-u. Pivot kupole je njena vertikalna osa.
  - Nakon odvajanja, dodati rotirajući čvor u GLB i komandu u katalog (catalog/main.js) koja rotira kupolu skriptom.
- [ ] Gotovo kad: u katalogu se kupole oklopnih vozova okreću, a topovi pucaju iz usta cevi u pravcu kupole.

<a id="ar-45"></a>
### AR-45 · Vozila i avioni: uštede i spremnost za igru

Cilj su što detaljniji lowpoly modeli spremni za igru, sa pokretnim delovima: tenk okreće kupolu i pokreće gusenice, vozilo okreće točkove (vlasnik). Pregled traži dve stvari (vlasnik): uštede (optimizacija, deljeni delovi) i tehnike za igru. Postojeći uzori: elise aviona su zasebni čvorovi, a avion bez svoje dobija zajedničku ([WarplaneModel](../core3d/actor/aircraft/WarplaneModel.js), `propeller`); Hotchkiss i Renault FT imaju kupolu kao deo i gusenice koje klize po teksturi ([HotchkissTracks](../core3d/actor/derived/HotchkissTracks.js), [RenaultTracks](../core3d/actor/derived/RenaultTracks.js)). Modeli iz STL-a za štampu nemaju UV ([OBRADA-3D](OBRADA-3D.md)), pa im klizanje gusenice traži nov UV ili drugu tehniku.

- [x] Claude: izmereno 170 modela bazena (vozila 120, avioni 37, topovi 13), skriptom nad GLB-om. Nalazi:
  - Trouglovi: tenkovi i oklopna vozila medijana 8.000–14.000, najviše 37.593; svih 170 zajedno 1,72 miliona, 34 MB.
  - Modeli iz STL-a za štampu (69, materijali `paint`/`track`/`tyre`/`gun`) nose milion trouglova, od toga 34 % u gusenicama i gumama; nemaju UV ni zasebne čvorove, pa im se ništa ne pomera.
  - Pokretni delovi postoje samo kod preuzetih modela sa imenovanim čvorovima: kupola (Panzer III lowpoly, T-34 lowpoly, SU-76, T-40, BA-64), točkovi (Panzer III teški, T-34-85, Ford, Willys, Fiat 618, BA-64, FK 96). Igra ih u bazenu ne koristi: vozilo bazena dobija samo `tankCondition()` ([ww2Vehicles](../core3d/actor/derived/ww2Vehicles.js)).
  - Crtanja su niska (medijana 3–4), osim izuzetaka: SU-85 186, Ford Model A 172, Flak 18 153, AB 41 101, SU-122 79, T-28 72, Sd.Kfz. 8 sa Flakom 63.
  - Najteži fajlovi: I-16 1,4 MB, SU-122 813 KB, SU-76 691 KB, Sd.Kfz. 8 sa Flakom 645 KB, Jagdpanther 621 KB.
  - Oznake: 50 modela nosi svoju kopiju iste slike oznaka 512×256 ([glb-decals.py](../scripts/glb-decals.py)), ukupno 140 KB, i po jedno crtanje.
  - Porodice istog postolja: Sd.Kfz. 250 (250, 250/7, 250/9, 250/11, 252, 253), 251 (251, 251/1 dva, 251/8, 251/17), 234 (234/3, 234/4, Puma), 222, osmotočkaši 231/232/263, Panzer III, Tiger I, T-34, Sherman, SU.
- [ ] Claude: iz nalaza izvući predloge, svaki sa uštedom ili dobitkom, cenom rada i rizikom, poređane po koristi za igru:
  - uštede: izuzeci po crtanjima i veličini fajla; deljeni delovi u porodici istog postolja (gusenice, točkovi, gume), kao elisa: deo se učita jednom, ali samo ako su delovi porodice zaista isti oblik i mera; zajedničke oznake i nalepnice (vlasnik): jedna slika oznaka za sve modele umesto kopije u svakom;
  - tehnike za igru: kupola i cev kao čvorovi sa osom okretanja, isečeni istim rezom kutijom kao delovi boje ([stl-to-glb.py](../scripts/stl-to-glb.py)); točak kao čvor iz reza prstenom koji već postoji za gume; gusenica sa UV-om duž trake i teksturom koja klizi, kao Hotchkiss; LOD za daleke scene; normal mapa umesto sitne geometrije.
- [x] Uzorak: Panzer IV ima kupolu koja se u katalogu okreće strelicama, tasterima Q i E i dugmićima na ekranu, cev koja se diže od −8° do +20°, plamen iz vrha cevi i gusenice sa slikom karika koja klizi dok vozi; kupola ne košta trouglove ni KB, samo jedno crtanje, a gusenice +44 KB.
- [x] Claude: kupola koja se okreće svim tenkovima bazena koji je imaju, odluka vlasnika. Postupak je [glb-turret.py](../scripts/glb-turret.py), tenk po tenk sa snimkom okrenute kupole, a ugao cevi iz izvora upisanog uz tenk. Urađeno 35 tenkova; bez kupole su jurišni topovi, lovci tenkova, tankete L3 i TK3 i M3A3 sa Pak 40, a tenkovi van rata ([outOfWar](../catalog/outOfWar.js)) se ne obrađuju (vlasnik).
- [ ] Claude: jedno jednostavno zajedničko ponašanje 3D tenka-neprijatelja, za sve igre, sa testom (vlasnik). Na uzoru [EnemyGun](../core3d/actor/artillery/EnemyGun.js), uz kupolu i cev modela. Ima četiri stanja: vozi, cilja, puca i olupina.
  - Vozi po putanji iz igre i usporava pred tačkom. Ne sudara se sa drugim tenkovima.
  - Vidi metu samo u dometu i kad ništa ne stoji između njih.
  - Kupolu okreće ograničenom brzinom, a cev u granicama iz modela.
  - Puca iz kratkog zastoja, kad cev gleda u metu. Što je meta dalja, to češće promašuje.
  - Pogođen se okreće prednjim oklopom ka strelcu. Teško oštećen se povlači.
- [ ] Kad tenkovi budu sređeni i ujednačeni, isto uraditi i za ostala vozila: delovi koji se pomeraju i zajedničko ponašanje (vlasnik).
- [ ] Gotovo kad: vlasnik ima predloge sa cenom, svaki tenk sa kupolom je okreće u katalogu, tenk-neprijatelj se sam bori u jednoj igri, i odlučeno je šta se još primenjuje na ostale (gusenice, točkovi, deljeni delovi, oznake).

<a id="tz-01"></a>
### TZ-01 · Merenje težine nivoa botom

Odloženo. Bot igra nivo stotinama puta kroz logiku igre, bez pregledača, sa dve-tri taktike prosečnog igrača, i vraća kratak zbir pobeda, vremena i gubitaka; nivo koji ispadne pretežak ili prelak dobija nove vrednosti i novo merenje. Igra se pokreće kao u unit testovima, sa `Math.random` sa semenom; zajednički tok nivoa i jedan ulaz po sceni prave se tek tada, koliko botu treba. Prvi nivo je [Kraljevo](IGRE.md#siege-of-kraljevo); pokretanje traži odobrenje vlasnika.

- [ ] Napisati bota i taktike za Kraljevo, pa za ostale igre.
- [ ] Uvesti podešavanje tri nivoa težine za sve igre: jedan modul sa tri nivoa kao množiocima štete, preciznosti i reakcije neprijatelja i zdravlja igrača, srednji je današnja igra, sačuvan u [podešavanjima](../ui/settings.js); svaka igra ga primenjuje na svoja tri-četiri mesta ([pravilo](ARHITEKTURA.md#obrasci-pri-nadogradnji)), a izbor na ekranu traži odobren tekst. Bot meri svaki nivo posebno.

## Ideje za kasnije

Ne rade se sada (vlasnik).

- Oznake kao dodaci koje vlasnik sam postavlja u katalogu, umesto da ih [glb-decals.py](../scripts/glb-decals.py) upeče u model, za vozila, avione i likove (vlasnik): [wearInsignia](../core3d/actor/characters/wearInsignia.js) se proširi na modele bez kostiju, oznake postanu dodaci sa klizačima kao kapa i ranac, upisi iz glb-decals.py se prebace na njih, a upečene oznake skinu iz modela; oko jednog dana.
- Nivoi sa diverzijama: miniranje pruge i dizanje voza u vazduh.

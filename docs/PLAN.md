# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [KONTEKST](KONTEKST.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| 1 | [EN-03](#en-03) | Brže učitavanje: modeli olakšani i sabijeni, kadar najviše 100.000 trouglova, keš | Claude | 🔄 In progress |
| 2 | [EN-02](#en-02) | Modeli ostalih 3D igara iznad 5 MB učitavaju se po potrebi, i na sporoj vezi | Claude | 📋 TODO |
| 3 | [CK-08](#ck-08) | Provera stanja arhitekture i tehničkog duga | Claude | 📋 TODO |
| 4 | [IG-42](#ig-42) | Bihać Republic: avantura, igrač traži zasedanje AVNOJ-a, usput sreće Tita, završava u rekonstruisanoj dvorani | Claude | 📋 TODO |
| 5 | [IG-44](#ig-44) | Physics-vehicle postaje „Zaplenjeni Kübelwagen”: zaseda, pa poruka štabu pre isteka vremena | Claude | 📋 TODO |
| 6 | [IG-43](#ig-43) | Spomenici kao virtuelni muzej na otvorenom: raspored, novi spomenici, kretanje i pasoš posetioca | Claude | 📋 TODO |
| 7 | [IG-54](#ig-54) | Opis porekla na jugoslovenskom ratištu za modele u katalogu koji ga nemaju | Claude | 📋 TODO |
| 8 | [IG-55](#ig-55) | Kraljevo: tenk gura olupine kamiona | Claude | 📋 TODO |
| 9 | [IG-56](#ig-56) | Ratweek: jasan cilj, bodovanje i uputstvo igraču | Claude | 🔄 In progress |
| 10 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |

<a id="todo"></a>
## TODO

<a id="en-03"></a>
### EN-03 · Brže učitavanje 3D scena

Sve 3D scene se predugo učitavaju, a na sporoj vezi igrač odustaje pre Starta. Cilj: svaka igra pre Starta učitava najviše 5 MB, a sve preko toga dinamički, u igri. Nijedan lik nema više od 10.000 trouglova, a cilj je i manje. Nijedan kadar ne sme da crta više od 100.000 trouglova odjednom, bar na mobilnim uređajima. Modele po potrebi vodi [EN-02](#en-02). [Crveni krst](../scenes/crveni-krst/Main.js) se ne optimizuje ni ovde ni u EN-02 (vlasnik).

Izmereno stanje po scenama, proverene mere i ono što se ne isplati su u [OPTIMIZACIJA](OPTIMIZACIJA.md#izmereno-u-scenama); svaka mera se meri pre i posle.

**Crtanje**, od najtežeg kadra:

- [ ] Claude: tehnike za daleke modele koje industrija koristi, uz 2D u 3D (vlasnik), popisane su i ocenjene u [Daleki modeli](OPTIMIZACIJA.md#daleki-modeli); ostaje da se za svaku primenjenu izmeri dobitak u trouglovima i uporede snimci, a mere upišu tamo. Stavke ispod su njeni prvi slučajevi.
- [ ] Claude: daleki likovi kao 2D slike okrenute ka kameri, kao padobranci u [Drvaru](../core3d/actor/soldiers/ParachutistSprite.js), a 3D model tek izbliza; slike se ne crtaju ručno, nego snimaju iz samog 3D modela iz nekoliko uglova, a prikazuje se ona najbliža uglu pod kojim ga igrač gleda (vlasnik); može biti najveća ušteda u scenama sa mnogo ljudi.
- [ ] Claude: `THREE.LOD` za daleke zgrade, vozila i avione gde kadar i dalje prelazi 100.000 trouglova, sa prostijim modelom ili slikom u daljini.

**Uslovne mere:**

- [ ] Claude, ako merenje na telefonu pokaže manjak memorije ili seckanje: KTX2/Basis teksture (`KTX2Loader`, `toktx`), koje smanjuju memoriju grafičke kartice 4–8 puta, ali ne i preuzimanje.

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
- [x] Claude: likovi koji nose istu kapu nose je kao zajednički dodatak (vlasnik), kao Peko i pop Vlado partizansku kapu u svojoj varijaciji, a ne kao deo svog modela.
- [ ] Claude: ono što jasno proizlazi iz pravila ispraviti odmah, sa testovima po [TESTING](TESTING.md); veće prepravke upisati kao zasebne stavke ovog plana, sa razlogom i cenom.
- [ ] Gotovo kad: ARHITEKTURA opisuje stvarni kod, `npm run verify` prolazi, a spisak preostalog duga je u planu.

<a id="ig-42"></a>
### IG-42 · Scena Bihać Republic

Scena iz grupe Others na naslovnoj ([scena](../scenes/bihac/), [kontekst](KONTEKST.md#bihać-republic)); vlasnik je odobrio obim ispod.

Zadatak: avantura u kojoj igrač po oslobođenom Bihaću traži gde se održava zasedanje AVNOJ-a; igra se završava kada uđe u dvoranu u kojoj je sednica, istorijski rekonstruisanu.

- [ ] Claude: igrač usput pita razne likove, koji ga upućuju dalje, i rešava sporedne zadatke; bez borbe.
- [ ] Claude: kurir zamoli igrača da odnese izveštaj u Vrhovni štab, gde igrač slučajno zatekne Tita, u izgledu „Komandant” iz [kataloga](http://localhost:8080/pages/catalog.html#3d/vojnici/partizani/drug-tito), bez maršalskih oznaka (maršal od 1943); Tito mu kaže gde je zasedanje, što je poslednji trag pre dvorane.
- [ ] Claude: dvorana Prvog zasedanja AVNOJ-a, 26–27. novembra 1942, po istorijskim fotografijama ([ISTORIJA](ISTORIJA.md#bihać-kraj-1942--polazište-za-bihać-republic)): raspored, zastave, parole i portreti, delegati na klupama; ulazak u nju je pobeda.

<a id="ig-44"></a>
### IG-44 · Scena physics-vehicle

Scena iz grupe Others na naslovnoj ([scena](../scenes/physics-vehicle/)) postaje igra „Zaplenjeni Kübelwagen”: partizan vozi oteti nemački automobil preko brda i skakaonica i nosi poruku štabu pre isteka vremena.

- [ ] Claude: igra počinje animacijom zasede, kao uvod u [Oštrelju](../scenes/ostrelj/Main.js): nemački automobil nailazi na balvane preko puta i staje, a partizani ubijaju dvojicu nemačkih oficira koji izlaze iz njega; tek posle toga počinje igra. Uvod se može preskočiti od drugog igranja.
- [ ] Otvoreno (vlasnik): kako bi igrač kasnije mogao da pređe u oklopno vozilo; treba smisliti.
- [ ] Claude: put od polaska do štaba preko reljefa, sa skakaonicama, vremenom na ekranu, porazom kad vreme istekne i pobedom na cilju; mesto i godina iz [ISTORIJA](ISTORIJA.md), okvir u [KONTEKST](KONTEKST.md), tekstovi u [texts.js](../scenes/texts.js).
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

<a id="ig-54"></a>
### IG-54 · Opisi modela bez zapisa

Info u katalogu prikazuje uvod iz `description` zapisa u [modelStatistics](../core/gameplay/modelStatistics.js); ovi modeli zapis nemaju ili ga ne koriste, pa nemaju ni opis.

- [x] Claude: zapis sa opisom porekla za 3D vozila iz [ww2Vehicles](../core3d/actor/derived/ww2Vehicles.js): Panzer 38(t), Panzer III, Panzer III teški, Panzer IV, Panzer I, Renault R35, Toldi, L3, Semovente L40, Semovente M42, Zrínyi II, oba Stuarta, oba T-34-85, Panhard 178, Sd.Kfz. 250, 232 i 263, BA-64, Kettenkrad, Kübelwagen, Schwimmwagen, VW 82E, oba Forda, GAZ-AAA, Sanitetski Blitz, ZIS-5 i Katjuša.
- [x] Claude: potvrditi izvorima jugoslovensku ulogu za modele koji sada imaju samo „čiji je”: Hummel, Marder II, Elefant, Sd.Kfz. 222, Puma, BP-42, Opel Blitz, Fiat 618, Horch, BMW R75, Zündapp, BMW R12, IMAM Ro.57, MFP, Vorpostenboot, Flak 38, Flak 18, Flak 36, PaK 38 i Schneider 155.
- [x] Gotovo kad: svaki model u katalogu sa podacima u Info ima i uvod o poreklu.

<a id="ig-55"></a>
### IG-55 · Kraljevo: olupine kamiona se guraju

Olupine kamiona na putu su sada nepomične prepreke ([kraljevo.js](../scenes/kraljevo/kraljevo.js), `strewn.lorry`); vlasnik hoće da ih tenk sudara i gura, kao barikade od džakova.

- [ ] Claude: olupina postaje telo sa masom izgorelog kamiona iz izvora (Opel Blitz prazan oko 2,1 t, bez tereta i guma lakša), koje Renault FT od 6,5 t gura sporo i uz otpor; borac koji se iza nje zaklanja ostaje uz nju dok se pomera ili traži drugi zaklon.
- [ ] Gotovo kad: unit test pokazuje da se olupina pomeri kad tenk udari u nju, a zaklon njenog borca ide za njom.

<a id="ig-56"></a>
### IG-56 · Ratweek: cilj, bodovi i uputstvo

Igra ima samo dva ishoda: pad aviona ili 500 poena; do tada se leti bez kraja nad proceduralno generisanim nivoom, a svaki uništen bitan objekat igraču vidljivo pokaže koliko je poena doneo. Mora biti igriva i na mobilnom (vlasnik, 2026-12-07).

- [x] Bodovanje u [Main](../scenes/ratweek/Main.js) (vlasnik, 2026-12-07): fabrika 50, voz u bekstvu 60, most 40, voz 30, lovac 25, Flakvierling 20, kula 15, vojnik 5, kuća civila −20; pobeda na 500, bez vremenske granice; uvod i poruka u letu „Score 500 points.” u [texts](../scenes/texts.js).
- [x] Paketi (vlasnik, 2026-12-07): selo (kuće, negativni poeni); most (most, kula, 2–3 vojnika); stanica (vozovi, kule, Flakvierling); fabrika (fabrika, kule); voz u bekstvu ka tunelu, sporiji od aviona, ali sa tunelom blizu, pa ako uđe, poeni su izgubljeni; ulaz tunela u brdo je novi model. Selo obično stoji odvojeno od vojnih ciljeva, a ponekad namerno blizu njih radi otežanja. Svaka dva kilometra paketima dodaju po jednog vojnika. Flakvierling stoji samo kod stanice, dvostruko veći u krugu džakova da se vidi, sa upola manjom štetom (vlasnik, 2026-12-07).
- [x] Lakša igra (vlasnik, 2026-12-07): kule i vojnici nanose upola manju štetu, a kad ih avion preleti pucaju za njim upola kraće; prvi lovac dolazi posle 40 s.
- [x] Lovci (vlasnik, 2026-12-07): sledeći dolazi 2 s ranije za svaki pređeni km, najranije 12 s posle prethodnog.
- [x] Trasa bez kraja, unapred osmišljena (vlasnik, 2026-12-07): [route.js](../scenes/ratweek/route.js) ponavlja niz od 5 km (ravnica sa stanicom, klisura sa rekom i mostovima, selo uz fabriku, voz u bekstvu ka tunelu, ravnica sa selom), a seme igre bira samo detalje; svaka dva kilometra dodaju po jednog vojnika, najviše 6 po kilometru.
- [x] Voz u bekstvu: na četvrtom kilometru niza voz kreće 250 m pred tunel brzinom 22 m/s (avion 40), tunel je kameni ulaz u kodu pod ogrankom brda; pogođen donosi 60, a u tunelu nestaje bez poena.
- [x] Tlo: svaki komad zemlje dobija sopstvenu sliku nacrtanu po svojoj ruti ([groundPaint](../scenes/ratweek/groundPaint.js), oko 7 ms po komadu), a velika slika od 408 KB i njen skript su uklonjeni.
- [x] Znak poena: [ScoreMark](../scenes/ratweek/ScoreMark.js), „+N” ili crveno „−N” iznad uništenog objekta, iste veličine na svakom ekranu, diže se i bledi za sekundu.
- [ ] Claude: provera u igri (na vlasnikov znak): izgled tla, tunela i oznake poena, i da li je voz u bekstvu stigljiv.
- [x] Gotovo kad: unit testovi pokazuju da isto seme daje istu trasu i da se trasa pravi i posle 50 km bez preklapanja objekata; da uništen objekat donosi poene iz tablice i diže svoj znak; i da kasniji odsečci imaju jaču odbranu i češće lovce.

<a id="tz-01"></a>
### TZ-01 · Merenje težine nivoa botom

Odloženo. Bot igra nivo stotinama puta kroz logiku igre, bez pregledača, sa dve-tri taktike prosečnog igrača, i vraća kratak zbir pobeda, vremena i gubitaka; nivo koji ispadne pretežak ili prelak dobija nove vrednosti i novo merenje. Igra se pokreće kao u unit testovima, sa `Math.random` sa semenom; zajednički tok nivoa i jedan ulaz po sceni prave se tek tada, koliko botu treba. Prvi nivo je [Kraljevo](KONTEKST.md#siege-of-kraljevo); pokretanje traži odobrenje vlasnika.

- [ ] Napisati bota i taktike za Kraljevo, pa za ostale igre.
- [ ] Uvesti podešavanje tri nivoa težine za sve igre: jedan modul sa tri nivoa kao množiocima štete, preciznosti i reakcije neprijatelja i zdravlja igrača, srednji je današnja igra, sačuvan u [podešavanjima](../ui/settings.js); svaka igra ga primenjuje na svoja tri-četiri mesta ([pravilo](ARHITEKTURA.md#obrasci-pri-nadogradnji)), a izbor na ekranu traži odobren tekst. Bot meri svaki nivo posebno.

## Ideje za kasnije

Ne rade se sada (vlasnik).

- Oznake kao dodaci koje vlasnik sam postavlja u katalogu, umesto da ih [glb-decals.py](../scripts/glb-decals.py) upeče u model, za vozila, avione i likove (vlasnik): [wearInsignia](../core3d/actor/characters/wearInsignia.js) se proširi na modele bez kostiju, oznake postanu dodaci sa klizačima kao kapa i ranac, upisi iz glb-decals.py se prebace na njih, a upečene oznake skinu iz modela; oko jednog dana.
- Nivoi sa diverzijama: miniranje pruge i dizanje voza u vazduh.

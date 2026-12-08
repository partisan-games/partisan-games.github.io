# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [IGRE](IGRE.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| 1 | [AR-40](#ar-40) | Uvoz modela iz Telegram Desktop-a: prvo tipovi kojih nema u projektu, pa lakše low poly verzije postojećih | Claude | 🔄 In progress |
| 2 | [EN-03](#en-03) | Brže učitavanje: modeli olakšani i sabijeni, kadar najviše 100.000 trouglova, keš | Claude | 🔄 In progress |
| 3 | [EN-02](#en-02) | Modeli ostalih 3D igara iznad 5 MB učitavaju se po potrebi, i na sporoj vezi | Claude | 📋 TODO |
| 4 | [CK-08](#ck-08) | Provera stanja arhitekture i tehničkog duga | Claude | 📋 TODO |
| 5 | [CK-09](#ck-09) | Enciklopedijski podaci odvojeni u novi folder `data/` | Claude | 📋 TODO |
| 6 | [IG-42](#ig-42) | Bihać Republic: avantura, igrač traži zasedanje AVNOJ-a, usput sreće Tita, završava u rekonstruisanoj dvorani | Claude | 📋 TODO |
| 7 | [IG-44](#ig-44) | Physics-vehicle postaje „Zaplenjeni Kübelwagen”: zaseda, pa poruka štabu pre isteka vremena | Claude | 📋 TODO |
| 8 | [IG-43](#ig-43) | Spomenici kao virtuelni muzej na otvorenom: raspored, novi spomenici, kretanje i pasoš posetioca | Claude | 📋 TODO |
| 9 | [IG-56](#ig-56) | Ratweek: jasan cilj, bodovanje i uputstvo igraču | Claude | 🔄 In progress |
| 10 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |

<a id="todo"></a>
## TODO

<a id="ar-40"></a>
### AR-40 · Uvoz modela iz Telegram Desktop-a

U [Telegram Desktop](C:/Users/d_pavlica/Downloads/Telegram%20Desktop) je stiglo mnogo modela, uglavnom STL za štampu 1:100 i 1:56. Uvoz ide po [OBRADA-3D](OBRADA-3D.md) (binarna pretraga, najviše 50.000 trouglova, Dunkelgrau za nemačka vozila, boja i oznake, izgled bez slike), a uvezena arhiva ide u Korpu.

- [x] Claude: prvo tipovi kojih nema u projektu, i to samo oni čiju upotrebu u Jugoslaviji 1941–45 potvrđuje izvor, naveden u README-u; to je prioritet (vlasnik). Kandidati: Nemački: Panzer III L i M/N/Flamm, Jagdpanzer IV (L/48 i L/70), Elefant/Ferdinand, Opel Maultier, Bison II, Karl-Gerät, Sd.Kfz. 250/9, Horch 830, Steyr 250, Panzer IV sa topom 88 mm, top 3,7 cm TAK 1918. Sovjetski: SU-100, KV-2, BT-5, T-35 (1933 i 1939), IS-3, BA-6, BA-10. Saveznički: Universal Carrier, Cromwell/Centaur, Sherman Firefly, Stuart M5/M5A1, M5/M9A1/M17, Humberette, protivoklopni top M5, haubica M114. Italijanski: L6/40, Fiat 3000, Semovente M43 105/25, AS-42, AS43, Cingoletta L40, Dovunque 35 i oklopni, Lince, S-37, 3RO, 655 Protetto, Renault ADR i oklopni; mađarski Nimrod; poljski Fiat 621; oklopni voz Zaamurets.
  - Uvezeno: Panzer III L i N, Jagdpanzer IV i IV/70, Sd.Kfz. 250/9, Opel Maultier, Polski Fiat 621, SU-100, L6/40, Sherman Firefly, M5A1 Stuart, Nimród, Universal Carrier, M5A1 polugusenično, Humber LRC, 3-inch M5 i haubica 155 mm M1. Oznake Firefly-ja, Stuarta i Maultiera nisu postavljene, jer nisu proverene na snimku.
  - Odbijeno, deformisano i na 50.000 trouglova: Elefant, Horch 830 R, Steyr 250, Fiat 3000, Semovente M43, AS-42, AS43, Cingoletta L40, Dovunque 35 i blindirani, Lince, S-37, 3RO, Fiat 665NM Protetto, Renault ADR i oklopni ADR.
  - Preskočeno, van ratišta: Cromwell, Bison II, Karl-Gerät, Zaamurets (Prvi svetski rat), „Panzer IV 88 mm” (izmišljen), 3,7 cm TAK 1918 (Prvi svetski rat), KV-2, T-35, BT-5, IS-3, BA-6, BA-10.
- [ ] Vlasnik: odluka o ostalima: drugi modeli tipova koje imamo (Panzer IV G, Tiger I, Panther, Jagdpanther, T-34-85, SU-85, SU-122, Sd.Kfz. 250/251, Somua, Sherman V, M4A3, Kübelwagen, Toldi, Zrínyi II, Semovente M42 i L40, FIAT L3, FT-17, Lancia 1ZM, 65/17, Fiat 626), posleratni (T-72, Centurion), piloti, sovjetski mitraljez, stanica i paketi Marharyte Bohush (oko 10 GB).
- [ ] Claude: posle uvoza, lakše low poly verzije modela koje već imamo, gde je postojeći model težak.
- [ ] Gotovo kad: svaki tip sa spiska je u katalogu ili odbijen sa razlogom u ovom planu.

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

<a id="ck-09"></a>
### CK-09 · Enciklopedijski podaci u folderu `data/`

U novi folder `data/` idu enciklopedijski podaci: istorijske činjenice o vozilima, avionima i oružju, kao mase, brzine, naoružanje, opisi i izvori (vlasnik). Tekstovi koje igra pokazuje ([texts.js](../scenes/texts.js)) su deo korisničkog interfejsa i ostaju gde jesu (vlasnik).

- [x] Claude: popisati fajlove sa enciklopedijskim podacima, na primer [modelStatistics](../data/modelStatistics.js) i [weaponStatistics](../data/weaponStatistics.js).
- [x] Claude: premestiti ih u `data/` kao cele fajlove, bez deljenja (vlasnik), popraviti uvoze, skripte i linkove u dokumentima, a pravilo o jednom izvoru u [CLAUDE.md](../.claude/CLAUDE.md) i [ARHITEKTURA](ARHITEKTURA.md) uskladiti sa novim putanjama.
- [x] Claude: spiskove vozila i aviona sa ratišta, [ww2Vehicles](../core3d/actor/derived/ww2Vehicles.js) i [ww2Aircraft](../core3d/aircraft/derived/ww2Aircraft.js), svesti na čiste podatke (ime, vrsta, boja, granata, fajl, mera, tačke pucanja), bez poziva funkcija i uvoza, pa ih premestiti u `data/`; razmeru i ugao nosa računa kod koji ih čita. U komentarima ostaje samo razlog mere; istorija i obrada modela su u njegovom README-u.
- [x] Claude: tabele istorijskih podataka iz [TENKOVI](TENKOVI.md), [oklopnih vozila](TENKOVI.md#oklopna-vozila-na-jugoslovenskom-ratištu) i [AVIONI](AVIONI.md) (ko je vozio, gde i kada, izvori) prebaciti u zapise u `data/`, a u md fajlovima ostaviti objašnjenje i link (vlasnik). Ljudima ih prikazuje stranica sajta kao tabele, a ne md koji pravi skript, jer bi on opet bio duplikat (vlasnik). Svaki red tabele koji ima model vodi na njega u katalogu (vlasnik).
- [ ] Gotovo kad: enciklopedijski podaci, istorijske tabele i spiskovi vozila i aviona su samo u `data/` i čitljivi su ljudima, a `npm run verify` prolazi.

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

<a id="tz-01"></a>
### TZ-01 · Merenje težine nivoa botom

Odloženo. Bot igra nivo stotinama puta kroz logiku igre, bez pregledača, sa dve-tri taktike prosečnog igrača, i vraća kratak zbir pobeda, vremena i gubitaka; nivo koji ispadne pretežak ili prelak dobija nove vrednosti i novo merenje. Igra se pokreće kao u unit testovima, sa `Math.random` sa semenom; zajednički tok nivoa i jedan ulaz po sceni prave se tek tada, koliko botu treba. Prvi nivo je [Kraljevo](IGRE.md#siege-of-kraljevo); pokretanje traži odobrenje vlasnika.

- [ ] Napisati bota i taktike za Kraljevo, pa za ostale igre.
- [ ] Uvesti podešavanje tri nivoa težine za sve igre: jedan modul sa tri nivoa kao množiocima štete, preciznosti i reakcije neprijatelja i zdravlja igrača, srednji je današnja igra, sačuvan u [podešavanjima](../ui/settings.js); svaka igra ga primenjuje na svoja tri-četiri mesta ([pravilo](ARHITEKTURA.md#obrasci-pri-nadogradnji)), a izbor na ekranu traži odobren tekst. Bot meri svaki nivo posebno.

## Ideje za kasnije

Ne rade se sada (vlasnik).

- Oznake kao dodaci koje vlasnik sam postavlja u katalogu, umesto da ih [glb-decals.py](../scripts/glb-decals.py) upeče u model, za vozila, avione i likove (vlasnik): [wearInsignia](../core3d/actor/characters/wearInsignia.js) se proširi na modele bez kostiju, oznake postanu dodaci sa klizačima kao kapa i ranac, upisi iz glb-decals.py se prebace na njih, a upečene oznake skinu iz modela; oko jednog dana.
- Nivoi sa diverzijama: miniranje pruge i dizanje voza u vazduh.

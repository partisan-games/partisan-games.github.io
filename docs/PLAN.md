# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [KONTEKST](KONTEKST.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| 1 | [EN-03](#en-03) | Brže učitavanje: modeli olakšani i sabijeni, kadar najviše 100.000 trouglova, keš | Claude | 🔄 In progress |
| 2 | [MO-09](#mo-09) | Modeli po potrebi: pre Starta samo prvi kadar; Kraljevo urađeno, sledi EN-02/EN-03 | Claude | 🔄 In progress |
| 3 | [EN-02](#en-02) | Animacije se učitavaju po potrebi, nekoliko sekundi pre upotrebe, i na sporoj vezi | Claude | 📋 TODO |
| 4 | [CK-08](#ck-08) | Provera stanja arhitekture i tehničkog duga | Claude | 📋 TODO |
| 5 | [AR-33](#ar-33) | Povezati gotova lica sa igrama i proveriti izbor | Claude | 🔄 In progress |
| 6 | [IG-50](#ig-50) | Prirodni nivoi: sva lica pre ponavljanja, iste animacije ne kreću zajedno | Claude | 🔄 In progress |
| 7 | [IG-42](#ig-42) | Bihać Republic: avantura, igrač traži zasedanje AVNOJ-a, usput sreće Tita, završava u rekonstruisanoj dvorani | Claude | 📋 TODO |
| 8 | [IG-44](#ig-44) | Physics-vehicle postaje „Zaplenjeni Kübelwagen”: zaseda, pa poruka štabu pre isteka vremena | Claude | 📋 TODO |
| 9 | [IG-43](#ig-43) | Spomenici kao virtuelni muzej na otvorenom: raspored, novi spomenici, kretanje i pasoš posetioca | Claude | 📋 TODO |
| 10 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |

<a id="todo"></a>
## TODO

<a id="en-03"></a>
### EN-03 · Brže učitavanje 3D scena

Sve 3D scene se predugo učitavaju, a na sporoj vezi igrač odustaje pre Starta. Cilj: svaka igra pre Starta učitava najviše 5 MB, a sve preko toga dinamički, u igri. Nijedan lik nema više od 10.000 trouglova, a cilj je i manje. Nijedan kadar ne sme da crta više od 100.000 trouglova odjednom, bar na mobilnim uređajima. Modele po potrebi vodi [MO-09](#mo-09), a animacije [EN-02](#en-02).

Izmereno stanje po scenama, proverene mere i ono što se ne isplati su u [OPTIMIZACIJA](OPTIMIZACIJA.md#izmereno-u-scenama); svaka mera se meri pre i posle.

**Crtanje**, od najtežeg kadra:

- [ ] Claude: Kraljevo (223.000 na telefonu, od toga nemački vojnici 54.000 i džakovi 37.000, sada smanjeni na 11.100, [OPTIMIZACIJA](OPTIMIZACIJA.md#izmereno-u-scenama)): daleke nemačke vojnike crtati kao slike (stavka ispod), a 37 zidova od džakova na daljini prostije, bez novih fajlova: prostija geometrija se pravi u pregledaču od istog modela (vlasnik), ili se džakovi jednog zaklona spajaju u jedan komad ([Daleki modeli](OPTIMIZACIJA.md#daleki-modeli)).
- [ ] Claude: Crveni krst (120.000): SS strelac i SS oficir se ne daju decimirati ([OBRADA-3D](OBRADA-3D.md#smanjenje-trouglova)), pa ostaju daleki likovi kao slike.
- [ ] Claude: Oštrelj je na telefonu ispod granice (86.000–98.000, neprijatelji su već lowpoly), a na računaru sa senkama crta oko 270.000: senka sunca (voz baca 65.000), borci na vozu, teren ređi u daljini, daleke jele kao slike.
- [ ] Claude: vozila do 10.000 trouglova (vlasnik), bez skrivenih strana pa decimacijom do granice oblika ([OBRADA-3D](OBRADA-3D.md#smanjenje-trouglova)); iznad su oklopna BR 57 (40.000), T3, Sd.Kfz. 232 i 263 (po 20.000), Kettenkrad (18.000), Panzer IV, Semovente M42 i Toldi (po 15.000) i Somua S35 (12.000); za sve njih decimacija gotovog modela niže vidno menja oblik (README svakog).
- [ ] Claude: tehnike za daleke modele koje industrija koristi, uz 2D u 3D (vlasnik), popisane su i ocenjene u [Daleki modeli](OPTIMIZACIJA.md#daleki-modeli); ostaje da se za svaku primenjenu izmeri dobitak u trouglovima i uporede snimci, a mere upišu tamo. Stavke ispod su njeni prvi slučajevi.
- [ ] Claude: daleki likovi kao 2D slike okrenute ka kameri, kao padobranci u [Drvaru](../core3d/actor/soldiers/ParachutistSprite.js), a 3D model tek izbliza; slike se ne crtaju ručno, nego snimaju iz samog 3D modela iz nekoliko uglova, a prikazuje se ona najbliža uglu pod kojim ga igrač gleda (vlasnik); može biti najveća ušteda u scenama sa mnogo ljudi.
- [ ] Claude: `THREE.LOD` za daleke zgrade, vozila i avione gde kadar i dalje prelazi 100.000 trouglova, sa prostijim modelom ili slikom u daljini.

- [ ] Claude: preispitati da li Kraljevu treba fizika i koliko je bitna za igru (vlasnik): šta igrač oseti bez nje (tenk gura džakove i barikade), a [ammo.js](../libs/ammo.js) je 1,9 MB pre Starta ([OPTIMIZACIJA](OPTIMIZACIJA.md#izmereno-u-scenama)); predlog sa merom vlasniku pre izmene.

**Uslovne mere:**

- [ ] Claude, ako se dobitak izmeri na HTTP/2, kao na GitHub Pages: `modulepreload` spisak po sceni, napravljen skriptom iz grafa uvoza; na HTTP/1.1 nije pomogao.
- [ ] Claude, ako merenje na telefonu pokaže manjak memorije ili seckanje: KTX2/Basis teksture (`KTX2Loader`, `toktx`), koje smanjuju memoriju grafičke kartice 4–8 puta, ali ne i preuzimanje.

- [ ] Gotovo kad: `npm run load-size` pokazuje najviše 5 MB pre Starta za svaku igru sa naslovne, probe pokazuje najviše 100.000 trouglova u najtežem kadru svake 3D igre sa `--touch`, a scene i dalje izgledaju isto.

<a id="mo-09"></a>
### MO-09 · Modeli po potrebi

[Crveni krst](../scenes/crveni-krst/Main.js) i druge 3D igre se na telefonu predugo učitavaju na sporoj vezi, pa igrač odustaje; udaljeni objekti treba da se učitavaju u igri. [Kraljevo](../scenes/kraljevo/Main.js) to već radi kroz [zajedničke delove po potrebi](../core3d/assets/piecesOnDemand.js) ([ARHITEKTURA](ARHITEKTURA.md)): pre Starta fajlovi modela padaju sa 9,4 MB na 8,0–8,6 MB, u MB kao kod `load-size` (raspored je nasumičan), jer likovi sa animacijama, 6,3 MB, i dalje dolaze pre Starta; to smanjuju [EN-02](#en-02) i olakšani likovi iz [EN-03](#en-03). Crveni krst ostaje kakav je: logor je mali, pa su mu skoro svi modeli unutar 50 m od starta i ušteda bi bila samo 0,1–0,26 MB od 4,6 MB, dok likovi nose 3,7 MB (vlasnik). Merenje je u [EN-03](#en-03); proveru na položenom telefonu daje `npm run mobile-check -- <igra>` ([TESTING](TESTING.md)), uz odobrenje vlasnika jer otvara pregledač.

- [ ] Claude: sledeći korak nisu novi nivoi nego [EN-02](#en-02) i [EN-03](#en-03), jer težinu pre Starta nose likovi; posle toga delovi po potrebi za ostale 3D igre iznad 5 MB, po pravilu vlasnika: pre Starta samo ono što je u magli vidljivo sa početnog mesta (u igri bez magle, u prvom kadru) i likovi i vozila koji su u borbi od početka, bez obzira na to da li objekat ima sudar, jer mu se sudar dodaje kad mu stigne model; odmah posle Starta ostatak u pozadini, od najbližeg igraču ka najdaljem, bez merenja brzine veze i bez zamenskog oblika. Animacije idu po istom pravilu kroz [EN-02](#en-02).
- [ ] Gotovo kad: merenje pokazuje koliko je bajtova manje pre Starta u svakoj igri, a igra se igra dok ostatak stiže.

<a id="en-02"></a>
### EN-02 · Animacije po potrebi

Animacije lika se sada učitavaju zajedno sa njegovim modelom ([withClips](../core3d/actor/characters/withClips.js), [models](../core3d/assets/models.js)), pa nivo na početku čeka i one koje pušta tek kasnije ili nikad. Pokret se već može učitati sam i dodati likovima u igri ([ARHITEKTURA](ARHITEKTURA.md#standardna-stanja-aktera)).

- [ ] Claude: nivoi na početku učitavaju samo animacije potrebne od prvog kadra, a ostale po potrebi, ne tek kad treba da se puste, nego nekoliko sekundi ranije, kada nivo zna da dolaze (na primer kad se zaseda ili prepreka pojavi na vidiku). Rok se računa za sporu vezu, pa se animacija traži dovoljno rano da stigne i tada. Zavisi od istog spiska mera kao [MO-09](#mo-09): trajanje radnje i trenutak pucnja tela sada se čitaju iz klipova.

<a id="ck-08"></a>
### CK-08 · Arhitektura i tehnički dug

Pre novih igara, posle olakšanja i učitavanja po potrebi, jer ti poslovi menjaju zajednički kod koji se proverava.

- [ ] Claude: pregledati zajednički kod (`core/`, `core3d/`, `ui/`, `catalog/`) prema [ARHITEKTURA](ARHITEKTURA.md): da li se dokument i kod slažu, dupliran kod na tri i više mesta, mrtav kod, delovi koji rade dva posla, preskočeni ili zastareli testovi, izuzeci u ESLint-u.
- [x] Claude: likovi koji nose istu kapu nose je kao zajednički dodatak (vlasnik), kao Peko i pop Vlado partizansku kapu u svojoj varijaciji, a ne kao deo svog modela.
- [ ] Claude: ono što jasno proizlazi iz pravila ispraviti odmah, sa testovima po [TESTING](TESTING.md); veće prepravke upisati kao zasebne stavke ovog plana, sa razlogom i cenom.
- [ ] Gotovo kad: ARHITEKTURA opisuje stvarni kod, `npm run verify` prolazi, a spisak preostalog duga je u planu.

<a id="ar-33"></a>
### AR-33 · Povezivanje gotovih lica

Obim je korišćenje već nacrtanih lica iz [kataloga](../catalog/stories/characters3d.js), bez novog crtanja. Neprihvaćeno [lice oficira sa brkovima](../assets/images/sources/nemci/ss-officer-face-02/README.md) ostaje sačuvano, ali se ne koristi u igrama kao odobren izgled.

- [ ] Claude: dovršiti korišćenje gotovih lica u igrama, uključujući dodatna lica koja su još samo u katalogu; raspodelu sprovesti kroz [IG-50](#ig-50). Za izbor i mape polaziti od postojećih kataloških podataka, [partisanLooks](../core3d/actor/derived/ww2/partisanLooks.js), [Chetnik](../core3d/actor/derived/ww2/Chetnik.js), [ChetnikSubara](../core3d/actor/derived/ww2/ChetnikSubara.js), [ssRiflemanLook](../core3d/actor/derived/ww2/ssRiflemanLook.js), [ssGunnerLook](../core3d/actor/derived/ww2/ssGunnerLook.js) i [GermanLowpoly](../core3d/actor/derived/ww2/GermanLowpoly.js). Već povezano ne prepravljati bez potrebe.
- [ ] Claude: proveriti izbor svih pripremljenih lica i vraćanje prvobitnog kroz postojeće uniforme, oznake i oružja, učitavanje mapa i pokret glave. Sačuvati istu odeću, šubare i kape, opremu, modele, kosture i klipove; provere prema [dozvolama](DOCS.md).

<a id="ig-50"></a>
### IG-50 · Prirodni nivoi

U nivou likovi istog modela nose sva njegova lica pre nego što se neko ponovi ([ART](ART.md#3d)), a likovi ne izvode iste pokrete u isto vreme ([ARHITEKTURA](ARHITEKTURA.md#standardna-stanja-aktera)). Različita lica sada dodeljuju Kraljevo (četnicima), Kraljevo, Crveni krst i Rajlovac (SS strelcima, SS mitraljescima i nemačkim strelcima, redom), Drvar (padobrancima, oba lica nemačkog strelca), Oštrelj (borcima u radničkoj odeći, redom radnikovo lice, Brka i lica logoraša), Bihać (Kočinim borcima, redom njegovo lice i pixel art portret iz 1943) i Jablanica (Italijanima); u Oštrelju su svi neprijatelji lowpoly, nemački strelci naizmence u dve uniforme, a četnici sa jednim licem. Partizani u Oštrelju smeju po dvojica da nose istu odeću, jer ih je mnogo (vlasnik).

- [ ] Claude: kako [AR-33](#ar-33) daje lica, rasporediti lica redom gde se modeli ponavljaju: Drvar (kolona; branioci dvorišta već nose sedam različitih izgleda), Crveni krst i Rajlovac (oficir je još jedini sa jednim licem, jer lice sa brkovima nije odobreno) i Jablanica (partizani; dvaput lice sa brkovima).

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

<a id="tz-01"></a>
### TZ-01 · Merenje težine nivoa botom

Odloženo. Bot igra nivo stotinama puta kroz logiku igre, bez pregledača, sa dve-tri taktike prosečnog igrača, i vraća kratak zbir pobeda, vremena i gubitaka; nivo koji ispadne pretežak ili prelak dobija nove vrednosti i novo merenje. Igra se pokreće kao u unit testovima, sa `Math.random` sa semenom; zajednički tok nivoa i jedan ulaz po sceni prave se tek tada, koliko botu treba. Prvi nivo je [Kraljevo](KONTEKST.md#siege-of-kraljevo); pokretanje traži odobrenje vlasnika.

- [ ] Napisati bota i taktike za Kraljevo, pa za ostale igre.
- [ ] Uvesti podešavanje tri nivoa težine za sve igre: jedan modul sa tri nivoa kao množiocima štete, preciznosti i reakcije neprijatelja i zdravlja igrača, srednji je današnja igra, sačuvan u [podešavanjima](../ui/settings.js); svaka igra ga primenjuje na svoja tri-četiri mesta ([pravilo](ARHITEKTURA.md#obrasci-pri-nadogradnji)), a izbor na ekranu traži odobren tekst. Bot meri svaki nivo posebno.

## Ideje za kasnije

Ne rade se sada (vlasnik).

- Oznake kao dodaci koje vlasnik sam postavlja u katalogu, umesto da ih [glb-decals.py](../scripts/glb-decals.py) upeče u model, za vozila, avione i likove (vlasnik): [wearInsignia](../core3d/actor/characters/wearInsignia.js) se proširi na modele bez kostiju, oznake postanu dodaci sa klizačima kao kapa i ranac, upisi iz glb-decals.py se prebace na njih, a upečene oznake skinu iz modela; oko jednog dana.
- Nivoi sa diverzijama: miniranje pruge i dizanje voza u vazduh.

# PLAN

Trajni spisak otvorenih poslova i ideja; završene stavke se uklanjaju, ovaj dokument ostaje.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| | **[TODO](#todo)** | | | |
| 1 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |
| 2 | [IG-42](#ig-42) | Razraditi scenu Bihać Republic | Vlasnik, Claude | 📋 TODO |
| 3 | [IG-43](#ig-43) | Razraditi scenu Spomenici | Vlasnik, Claude | 📋 TODO |
| 4 | [IG-44](#ig-44) | Razraditi scenu physics-vehicle | Vlasnik, Claude | 📋 TODO |
| 5 | [IG-45](#ig-45) | Partizanke u svim nivoima sa partizanima, oko 20–25% boraca | Claude | 📋 TODO |
| 6 | [IG-46](#ig-46) | Strelac (lovac) umesto udaljenih vojnika u nekim nivoima | Claude | 📋 TODO |
| 7 | [AR-15](#ar-15) | Jedna boja uniforme i nasumična istrošenost u igri, za sve armije | Claude | 📋 TODO |
| 8 | [IG-47](#ig-47) | Oštrelj: posle ukrcavanja igrač je mitraljezac na vozu, do cilja | Vlasnik, Claude | 📋 TODO |
| 9 | [AR-25](#ar-25) | Senke u uglovima upečene u boje temena svih 3D modela bez slika | Claude | 📋 TODO |
| 10 | [AR-26](#ar-26) | Oznake na 3D vozilima: krst, broj na kupoli, crvena zvezda | Claude | 📋 TODO |
| 11 | [AR-27](#ar-27) | Bolja slika Panzera III: Dunkelgrau, a nova tekstura ako ne bude dovoljno | Claude, Codex | 📋 TODO |
| 12 | [AR-28](#ar-28) | Istorijske boje sporednih delova SU-85 | Claude | 📋 TODO |
| 13 | [AR-29](#ar-29) | Manje crtanja: spajanje delova sa više materijala i atlasi slika tenkova | Claude | 📋 TODO |
| 14 | [AR-30](#ar-30) | Neiskorišćeni tenkovi A7V, Mark I i T-18 | Claude | 📋 TODO |


## Održavanje plana

Ovo je spisak otvorenih poslova, bez istorije. Urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [KONTEKST](KONTEKST.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

<a id="todo"></a>
## TODO

<a id="tz-01"></a>
### TZ-01 · Merenje težine nivoa botom

Odloženo. Bot igra nivo stotinama puta kroz logiku igre, bez pregledača, sa dve-tri taktike prosečnog igrača, i vraća kratak zbir pobeda, vremena i gubitaka; nivo koji ispadne pretežak ili prelak dobija nove vrednosti i novo merenje. Igra se pokreće kao u unit testovima, sa `Math.random` sa semenom; zajednički tok nivoa i jedan ulaz po sceni prave se tek tada, koliko botu treba. Prvi nivo je [Kraljevo](KONTEKST.md#siege-of-kraljevo); pokretanje traži odobrenje vlasnika.

- [ ] Napisati bota i taktike za Kraljevo, pa za ostale igre.
- [ ] Uvesti podešavanje tri nivoa težine za sve igre: jedan modul sa tri nivoa kao množiocima štete, preciznosti i reakcije neprijatelja i zdravlja igrača, srednji je današnja igra, sačuvan u [podešavanjima](../ui/settings.js); svaka igra ga primenjuje na svoja tri-četiri mesta ([pravilo](ARHITEKTURA.md#obrasci-pri-nadogradnji)), a izbor na ekranu traži odobren tekst. Bot meri svaki nivo posebno.

<a id="ig-42"></a>
### IG-42 · Scena Bihać Republic

Scena iz grupe Others na naslovnoj ([scena](../scenes/bihac/), [kontekst](KONTEKST.md#bihać-republic)); obim dorade dogovara vlasnik.

<a id="ig-43"></a>
### IG-43 · Scena Spomenici

Scena iz grupe Others na naslovnoj ([scena](../scenes/spomeniks/)); obim dorade dogovara vlasnik.

<a id="ig-44"></a>
### IG-44 · Scena physics-vehicle

Scena iz grupe Others na naslovnoj ([scena](../scenes/physics-vehicle/)); ime i obim dorade su otvoreni.

<a id="ig-45"></a>
### IG-45 · Partizanke u nivoima

U svakom nivou u kom se bore partizani oko 20–25% boraca su žene (vlasnik, 2. 12. 2026); u 3D nivoima to su [3D partizanke](../core3d/actor/derived/ww2/PartisanWomen.js).

- [x] Popis 3D nivoa i koliko partizanki ide u svaki (20–25% boraca):
  - [Bihać](../scenes/bihac/Main.js): 10 drugova lutaju ulicama, od njih 2–3 partizanke;
  - [Drvar](../scenes/drvar/Main.js): 7 drugova na položajima, od njih 2;
  - [Jablanica](../scenes/jablanica/Infantry.js): 11 boraca, od njih 2–3;
  - [Kraljevo](../scenes/kraljevo/Main.js): 6 partizana, od njih 1–2;
  - [Oštrelj](../scenes/ostrelj/Main.js): oko 20 boraca u vozu, pratnji i masi na peronu, od njih 4–5;
  - [Spomenici](../scenes/spomeniks/Main.js) imaju samo igrača, a [Crveni krst](../scenes/crveni-krst/Main.js) imenovane logoraše, pa ostaju bez izmene.
- [x] Partizanke uvedene u svaki od tih nivoa, u podrazumevanoj odeći iz kataloga, sa svojim oružjem i opremom.
- [ ] Povezati partizanke u 2D nivoe sa partizanima, oko 20–25% boraca: [atlas sa puškom](../assets/images/game-ready/vojnici/partizanka-03/) i [atlas sa ogrtačem i automatom](../assets/images/game-ready/vojnici/partizanka-ogrtac/) opisani su uz [uzore i gotove atlase](references/ww2-yu/partizanke/README.md#likovni-uzori-i-gotovi-atlasi), sa mapiranjem radnji u [prvom](../catalog/stories/partisanWoman03Art.js) i [drugom opisu arta](../catalog/stories/partisanWomanCapeArt.js). Claude povezuje iste resurse u prikaz aktera i nivoe, bez posebne kopije arta, i proverava prelaze radnji, oba smera, paljbu, pogotke i padove u granicama [dozvola](DOCS.md); tačan model automata sa ilustracije još nije potvrđen i ne vodi se kao MP40.
- [ ] Uključiti i [atlas iz Drvara](../assets/images/game-ready/vojnici/partizanka-drvar-1944/atlas.webp), sa [mapiranjem 11 radnji](../catalog/stories/partisanWomanDrvarArt.js). U [SideSoldierSprite.movement](../core/actor/soldiers/SideSoldierSprite.js) trenutno se uvek bira `walk` ako postoji; Claude treba da omogući zaseban izbor nacrtanog `run` kroz postojeći prikaz i katalog, prema stvarnom tempu aktera. Proveriti oba kretanja u oba smera, faze oslonca i leta, povratak na izabrani tempo posle paljbe/pogotka, ustajanje i padove; posebno rafal i tačku bljeska pri stojećoj i klečećoj paljbi. Codex je proverio slike i registraciju podataka, bez pokretanja browsera ili programskih testova.

<a id="ig-46"></a>
### IG-46 · Strelac (lovac) kao udaljeni vojnik

[Strelac (lovac)](../core3d/actor/derived/ww2/GermanLowpoly.js), model od oko sedamsto trouglova, zamenjuje udaljene nemačke vojnike u nekim nivoima, radi brzine igre (vlasnik, 3. 12. 2026).

- [ ] Popisati 3D nivoe u kojima se Nemci vide izdaleka, i koji modeli sada stoje tamo.
- [ ] Strelac (lovac) uveden u nivoe koje vlasnik izabere, a igra radi i izgleda kao pre.

<a id="ig-47"></a>
### IG-47 · Oštrelj: odbrana voza

Ideja vlasnika (3. 12. 2026). [Oštrelj](../scenes/ostrelj/Main.js) više nije samo uvod: kad se borci ukrcaju, kamera ne gleda voz kako odlazi, nego počinje nivo. Igrač je mitraljezac na vagonu, a neprijatelji iskaču sa svih strana pruge, kao u [Oslobođenju Beograda](KONTEKST.md#liberation-of-belgrade-otpisani), samo u 3D. Pobeda je kad voz stigne na cilj.

- [ ] Odrediti cilj vožnje, na primer Bihać ili front.
- [ ] Nivo napravljen po dogovorenom.

<a id="ar-15"></a>
### AR-15 · Jedna boja uniforme i nasumična istrošenost

Ista uniforma ima uvek istu, istorijsku boju, iz jednog izvora, kod svih vojnika i u svim armijama (vlasnik, 3. 12. 2026). Istrošenost nije zasebna varijacija nego stanje svake (vlasnik, 3. 12. 2026): skript za svaku teksturu uniforme pravi tri stepena istrošenosti, izbledelu boju na ramenima i leđima i blato na nogavicama i kolenima, a svaki vojnik u nivou nasumično dobija jedan od njih. Katalog pokazuje novu uniformu, bez izbora istrošenosti, a igra ništa ne boji dok traje (vlasnik, 3. 12. 2026).

- [ ] Nasumične nijanse i blato po vojniku uklonjeni, a svaka uniforma ima jednu boju.
- [ ] Skript pravi tri stepena istrošenosti za svaku teksturu uniforme.
- [ ] Vojnici u nivoima nasumično dobijaju stepen istrošenosti; katalog ostaje na novoj uniformi.

<a id="ar-25"></a>
### AR-25 · Upečene senke na 3D modelima bez slika

Modeli obojeni samo bojom materijala, kao [SU-85](../assets/models/tank/su-85/README.md), izgledaju ravno. Uglovi, procepi, prostor oko točkova i ispod nadgradnje dobijaju tamniju boju temena, izračunatu jednom u [skripti za farbanje](../scripts/paint-vehicles.py) (vlasnik, 3. 12. 2026). Broj trouglova i zajednički kod igara se ne menjaju.

- [ ] Skript računa zaklonjenost svakog temena i upisuje je kao boju temena (`COLOR_0` u GLB, `LayerElementColor` u FBX), na jednom vozilu za probu.
- [ ] Svi 3D modeli bez slika u katalogu imaju upečene senke.

<a id="ar-26"></a>
### AR-26 · Oznake na 3D vozilima

Uz istorijsku boju i [upečene senke](#ar-25), vozila dobijaju oznake kao male nalepnice preko modela: nemački krst, broj na kupoli ili crvenu zvezdu, svaka kao jedna mala slika na nekoliko trouglova (vlasnik, 3. 12. 2026). Slika preko celog modela, sa prljavštinom i ogrebotinama, traži posebno razvijanje svakog modela za teksturu, pa ostaje van ove stavke.

- [ ] Istorijske oznake po vojsci i periodu, kao male slike, i način da se nalepe na vozilo u fajlu modela, na jednom vozilu za probu.
- [ ] Sva 3D vozila u katalogu imaju oznake svoje vojske.
- [ ] [Panhard 178](../assets/models/vehicle/armored-car/panhard-178/README.md) ima nemačke oznake, jer su zaplenjeni služili Nemcima (vlasnik, 3. 12. 2026).

<a id="ar-27"></a>
### AR-27 · Slika Panzera III

[Panzer III](../assets/models/tank/panzer-III-detailed/README.md) ima svetlosivu sliku umesto Dunkelgrau, a gusenice su na njoj razmazane pruge (vlasnik, 3. 12. 2026).

- [ ] Postojeća slika prebojena u Dunkelgrau, viđenu izdaleka (`from_afar`), [skriptom za farbanje](../scripts/paint-vehicles.py).
- [ ] Ako tenk i dalje izgleda slabo, nova slika od Codexa, po postojećem razvijanju modela.

<a id="ar-28"></a>
### AR-28 · Sporedne boje SU-85

Predlog iz pregleda tenkova: trup je u 4BO, ali ostali delovi nose autorove boje, a sanduci su svetlobež. Nisu iz istorijskih izvora, a odudaraju od zelenog trupa.

- [ ] Sanduci u 4BO, ostali delovi u čelik ili gumu, u [skripti za farbanje](../scripts/paint-vehicles.py).

<a id="ar-29"></a>
### AR-29 · Manje crtanja tenkova

Predlog iz pregleda tenkova: svaki materijal dela je jedno crtanje. Tenkovi iz [bazena](../core3d/actor/derived/ww2Vehicles.js) sada spajaju delove istog materijala (`mergeStill`), ali [spajanje](../core3d/geometry/mergeParts.js) preskače delove sa više materijala, pa Panzer III teški ostaje na 39 crtanja (točkovi sa gumom). M4 Sherman lowpoly ima 12, a Panther 7 materijala, svaki sa svojom slikom.

- [ ] Spajanje deli deo sa više materijala po materijalu pre spajanja, sa testom, jer je kod zajednički.
- [ ] Slike Shermana lowpoly i Panthera u po jednom atlasu, ako to smanji crtanja bez gubitka oštrine.

<a id="ar-30"></a>
### AR-30 · Neiskorišćeni tenkovi

U [tank](../assets/models/tank) stoje modeli koje ne koristi nijedna igra ni katalog: A7V i Mark I iz Prvog svetskog rata, i sovjetski T-18 (MS-1) iz 1928, sa skoro crnim bojama. Predlog: A7V i Mark I obrisati, jer katalog drži samo Drugi svetski rat, a T-18 obrisati ili uvesti u bazen sa istorijskom bojom.

- [ ] A7V i Mark I obrisani, a T-18 obrisan ili uveden u bazen.

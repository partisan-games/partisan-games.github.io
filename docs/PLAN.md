# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [KONTEKST](KONTEKST.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| | **[TODO](#todo)** | | | |
| 1 | [AR-27](#ar-27) | Nova slika Panzera III, ako Dunkelgrau ne bude dovoljan | Codex, Claude | 📋 TODO |
| 2 | [AR-26](#ar-26) | Oznake na teksturama Panthera i Renaulta FT; nemački i ustanički Hotchkiss | Codex, Claude | 📋 TODO |
| 3 | [IG-47](#ig-47) | Oštrelj: posle ukrcavanja igrač brani voz za protivavionskim topom | Vlasnik, Claude | 🔄 U toku |
| 4 | [IG-42](#ig-42) | Razraditi scenu Bihać Republic | Vlasnik, Claude | 📋 TODO |
| 5 | [IG-43](#ig-43) | Razraditi scenu Spomenici | Vlasnik, Claude | 📋 TODO |
| 6 | [IG-44](#ig-44) | Razraditi scenu physics-vehicle | Vlasnik, Claude | 📋 TODO |
| 7 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |
| 8 | [AR-31](#ar-31) | Pop Vlado precrtan po uzoru, Vladi Zečeviću | Codex, Claude | 🔄 In progress |
| 9 | [AR-32](#ar-32) | Ju 88 precrtan, oštrije slike | Codex, Claude | 📋 TODO |
| 10 | [AR-33](#ar-33) | Bar dva lica za svakog 3D vojnika | Codex, Claude | 📋 TODO |
| 11 | [AR-35](#ar-35) | Možda: maršal Tito kao varijacija SS oficira | Codex, Claude | 📋 TODO |
| 12 | [IG-50](#ig-50) | Prirodni nivoi: lica se ne ponavljaju, iste animacije ne kreću zajedno | Claude | 📋 TODO |
| 13 | [AR-36](#ar-36) | Igrač sa puškom u Crvenom krstu precrtan | Codex, Claude | 🔄 In progress |
| 14 | [IG-51](#ig-51) | Izbaciti mine iz nivoa Crveni krst | Claude | 📋 TODO |
| 15 | [IG-52](#ig-52) | Puškom uništavati reflektore u Crvenom krstu | Claude | 📋 TODO |
| 16 | [IG-53](#ig-53) | Zajednički nišan i indikator punjenja u svim FPS igrama | Claude | 📋 TODO |

<a id="todo"></a>
## TODO

<a id="ar-27"></a>
### AR-27 · Slika Panzera III

[Panzer III](../assets/models/tank/panzer-III-detailed/README.md) je prebojen u Dunkelgrau ([skripta za farbanje](../scripts/paint-vehicles.py)), ali su mu gusenice i dalje razmazane pruge, jer je njihov deo slike razvučen po razvijanju modela (vlasnik, 3. 12. 2026).

- [ ] Ako tenk i dalje izgleda slabo, nova slika od Codexa, po postojećem razvijanju modela.

<a id="ar-26"></a>
### AR-26 · Oznake na 3D vozilima

Vozila nose oznake vojske po [pravilu oznaka](ART.md#3d); GLB oklopna vozila ih već imaju.

- [ ] Codex crta oznake vojske i perioda pravo na teksturu [Panthera](../assets/models/tank/panther-a/model.fbx) (deo slike tela u `panther-atlas.webp`, mesto na delu boka koji je poseban za levu i desnu stranu, oko 70%) i [Renaulta FT](../assets/models/tank/renault-ft/README.md) ([renault-ft-base.webp](../assets/images/textures/vehicles/renault-ft-base.webp)) (vlasnik, 4. 12. 2026).
- [ ] Codex crta dve nove teksture [Hotchkissa H35](../assets/models/tank/hotchkiss-h35.glb), umesto francuskih oznaka (zastava i broj 40144 spreda, broj 30 na kupoli): nemačku, kakav su ga Nemci koristili u Jugoslaviji, i ustaničku, odnosno partizansku, za tenk ustanika u [Kraljevu](KONTEKST.md#siege-of-kraljevo), po [fotografijama ustaničkog tenka](references/ww2-yu/ustanicki-tenk/README.md): jednobojan, bez kamuflaže i jasnih oznaka (vlasnik, 4. 12. 2026). Obe idu u katalog kao izgledi tenka, a ustanička u Kraljevo.

<a id="ig-47"></a>
### IG-47 · Oštrelj: odbrana voza

[Oštrelj](../scenes/ostrelj/Main.js) posle uvoda postaje nivo: igrač iz prvog lica brani voz za zaplenjenim Flakvierlingom 38 na zadnjoj platformi ([razrada igre](KONTEKST.md#partisan-railway)). Igra se, ali nije uzbudljiva: 25 istih nemačkih puškara iza kamena, bez prioriteta i opasnih trenutaka; neprijateljska paljba se ne čuje, promašaj se ne vidi, a stanica za vodu je prazna. Koraci ispod prave igru po uzoru na najbolje igre žanra: odeljke za topom u Call of Duty („Death From Above“ i strelci u bombarderima), voz u Uncharted 2, konvoj u Gears of War 2, Time Crisis II, Operation Wolf, Star Fox 64 i pratnju u Deep Rock Galactic.

**Osećaj igre:**
- Nijednih pola minuta isto: svaka deonica donosi jednu novu pretnju, prvo blagu, pa ozbiljnu (Halo, Super Mario 3D Land).
- Talas, pa predah: zasede dolaze u grupama, sa 10–20 sekundi mira između, a stajanje voza je odbrana koja raste i završava se polaskom (Left 4 Dead, Deep Rock Galactic, Gears of War 2).
- Svaka pretnja se najavi pre nego što pogodi i traži svoj odgovor (Time Crisis II, Doom, Operation Wolf).
- Svaki rafal se vidi i čuje: svetleći meci, prašina, varnice i iverje; kamen zadržava, drvo propušta, uvek isto (Vlambeer, Rainbow Six Siege).
- Saborci su borci, a ne teret: pucaju sami, viču odakle dolazi vatra, a svaki gubitak se oseti (Star Fox 64, Red Dead Redemption 2).

**Tok vožnje** (vreme od prelaza za top; brojevi su polazni i štimaju se u kodu):

| Deonica | Vreme | Šta se dešava | Vrhunac | Predah |
|---|---|---|---|---|
| Jelova šuma, 9 m/s | 0–45 s | Prvi plotun dolazi odmah posle prelaza za top, a saborac viče stranu. Dve grupe Nemaca iza trupaca i panjeva, 40–120 m od pruge: prvo dvojica levo, pa trojica desno. | Druga grupa, iza trupaca kroz koje rafal prolazi. | 10–15 s pred zaravan |
| Kamenita zaravan, uspon, 5 m/s | 45–115 s | Mitraljesko gnezdo na uzvišici tuče platformu dugim rafalima svetlećih metaka; puškari iza suhozida u dve grupe, strane se smenjuju. | Gnezdo, koje i posle prolaska voza puca s leđa. | pred usek |
| Usek i most, 6 m/s | 115–165 s | Bombaši na ivicama useka, iznad voza; pa miner pred mostom, koga saborac najavi kad se ukaže. | Miner: ako preživi, voz staje, a zaseda puca sa obe strane dok on ne padne. | prelaz preko mosta |
| Zaselak i stanica za vodu, 4 m/s | 165 s – kraj | Četnici iz kuća, iza plotova, plastova sena i štala; voz staje po vodu i drži se dok ne padnu tri talasa, poslednji sa mitraljezom u prozoru štale. | Odbrana na stanici. | polazak i pobeda |

**Pretnje:**

| Pretnja | Najava | Kako se gađa | Posledica | Gde | Postoji li |
|---|---|---|---|---|---|
| Puškar, Nemac ili četnik | ustaje iza zaklona i nišani pre rafala; blesak i pucanj se čuju | dok je izvan zaklona, ili kroz drvo | slabo nagriza zdravlje igrača i boraca | svuda | Nemac da, četnik iza zaklona ne |
| Mitraljesko gnezdo | dugi rafali svetlećih metaka i glas mitraljeza | rafal po zaklonu ga drži dole; pada kad izviri | jaka vatra po platformi | zaravan, prozor štale | ne |
| Bombaš | ustaje na ivici useka sa podignutom bombom | oboriti ga pre nego što baci | bomba ranjava sve oko mesta gde padne | usek | nemački bombaš u katalogu, bacanje na voz ne |
| Miner | saborac ga najavi; kleči kraj šine ispred voza | oboriti ga pre nego što voz stigne | voz staje, zaseda puca sa obe strane | pred mostom | da |
| Možda: avion | motor koji raste; saborci viču | rafalom ispred njega, po svetlećim mecima | mitraljira platforme | posle stanice za vodu | modeli da, napad ne |

**Povratna informacija:**
- Svaki četvrti metak je svetleći, pa se vidi kuda rafal ide.
- Promašaj diže prašinu na zemlji i varnice na kamenu, a pogodak u drvo iverje.
- Neprijateljska paljba se čuje do kraja dometa, ne samo do 25 m.
- Crveni luk pokazuje odakle puca onaj ko pogađa igrača (postoji); saborac pod vatrom viče stranu.
- Na ekranu je broj živih saboraca, kao u Kraljevu.
- Traka pod nišanom pokazuje toplotu cevi pre pregrevanja, a vrele cevi se dime.

#### Koraci

Osnova: nivo radi i pošteno se igra.

- [ ] **Neprijatelj gađa samo ono što vidi** (Claude)
  - Šta: [`CoverFighter`](../core/gameplay/controllers/CoverFighter.js) dobija `sees` iz [`limitVisibility`](../core3d/visibility.js), koji nivo sada odbacuje, i `clearShot` koji gleda vagone, kuće, kamene zaklone i teren useka. Isti zakloni i teren zaustavljaju i igračev hitac, koji danas prolazi kroz zemlju. Sada neprijatelj pogađa kroz voz, kuće i maglu.
  - Uzor: `sees` u [Kraljevu](../scenes/kraljevo/Main.js).
  - Gotovo kad: jedinični test: `sees` i `clearShot` nivoa odbijaju metu kad između stoji vagon ili zid useka, a puštaju je na čistom.
- [ ] **Paljba se čuje, promašaj se vidi** (Claude)
  - Šta: nov profil za daleku paljbu u [audioProfiles.js](../core/io/audio/audioProfiles.js), za rafal [`CoverSoldierModel`](../core3d/actor/soldiers/CoverSoldierModel.js), koji danas ide profilom `rifle` i gasi se na 25 m. Igračev `CharacterModel` dobija `impactAt`, pa promašaj diže prašinu ili varnice.
  - Uzor: `impactAt` u [Crvenom krstu](../scenes/crveni-krst/Main.js).
  - Gotovo kad: jedinični test: novi profil se čuje na 140 m, a `rifle` je i dalje tih posle 25 m.
- [ ] **Svaki borac drugačiji** (Claude)
  - Šta: izgledi `zimski` i `smb` ne postoje u [`partisanLooks`](../core3d/actor/derived/ww2/partisanLooks.js), pa ih nivo crta kao `strelac` i na platformama su tri ista borca; dati im postojeće izglede koje niko drugi u nivou ne nosi ([IG-50](#ig-50)).
  - Gotovo kad: jedinični test: svaki izgled iz `ostrelj` postoji, a nijedan se ne ponavlja na vozu.

Katalog i blokovi, pre nivoa.

- [ ] **Možda: puškomitraljez umesto Flakvierlinga** (Claude)
  - Šta: igrač brani voz puškomitraljezom na platformi, kao [puškomitraljezac na kuli u Jajcu 1943](https://sh.wikipedia.org/wiki/Datoteka:Puskomitraljezac_na_kuli_Jajce_1943.jpg). Njegov metak ne obara čoveka kao metak od 20 mm (60 prema 150 štete, na 100 zdravlja), a okvir mu je manji, pa je borba teža i rafal kraći; protiv aviona je slabiji. Pogled iz prvog lica sa mitraljezom postoji u [Drvaru](../scenes/drvar/WeaponView.js). Ako se izabere, sledeći korak važi za puškomitraljez.
- [ ] **Flakvierling 38 na platformi u katalogu** (Claude)
  - Šta: [FlakView](../scenes/ostrelj/FlakView.js) sa `gunnerEye` prelazi u `core3d`, jer katalog ne sme da uvozi igre. Priča prikazuje top iz sedišta nišandžije: paljbu sa svakim četvrtim metkom svetlećim, toplotu cevi na traci pod nišanom pre pregrevanja, dim iz vrelih cevi, zastoj dok se ne ohlade, smenu okvira od 3 s i komandu „punilac pao“, koja smenu okvira udvostručuje. Traka se ne pali između dva metka.
  - Uzor: [HeatedFirearm](../core/gameplay/HeatedFirearm.js), [ProjectilesModel](../core3d/actor/ProjectilesModel.js), svetleći meci u [Jablanici](../scenes/jablanica/Tracers.js).
  - Gotovo kad: priča prikazuje sve navedeno; jedinični testovi grejanja prolaze, a novi pokazuje da pad punioca udvostručuje smenu okvira; fascikla bloka je u [catalogCoverage](../tests/unit/catalogCoverage.test.js).
- [ ] **Neprijatelj iza zaklona: Nemac i četnik** (Claude)
  - Šta: `CoverSoldierModel` prima opis vojnika, umesto nemačkog puškara koji je sada fiksan, pa i [četnik](../core3d/actor/derived/ww2/Chetnik.js) puca iz zaklona; dobija trzaj na pogodak koji ga ne obori. `CoverFighter` dobija prikovanost: hitac u njegov zaklon drži ga dole nekoliko sekundi duže (Brothers in Arms), pa ni rafal po kamenu nije uzalud. Lica i izgledi se ne ponavljaju ([IG-50](#ig-50), [AR-33](#ar-33)).
  - Uzor: `coverClips` i `coverModel` [nemačkog puškara](../core3d/actor/derived/ww2/GermanSoldier.js); [YardDefender](../scenes/drvar/yardCover.js).
  - Gotovo kad: jedinični testovi: četnik ima sve pokrete zaklona; prikovan puškar ne ustaje dok mu ne istekne vreme. Priče nemačkog i četničkog puškara iz zaklona u 3D: ustaje, nišani, puca, saginje se, prikovan je, pada.
  - Zamke: [catalogCoverage](../tests/unit/catalogCoverage.test.js) ne proverava `core3d/actor/soldiers`; tu fasciklu dodati.
- [ ] **Mitraljesko gnezdo** (Claude)
  - Šta: mitraljezac iza džakova ili kamena kao borac iz zaklona, sa dugim rafalom, svetlećim mecima i jakom vatrom; nemački ([MG 34](../core3d/actor/derived/ww2/GermanMachineGunnerMG34.js)) i četnički ([sa šubarom](../core3d/actor/derived/ww2/ChetnikSubara.js)); prikovan je kao puškar.
  - Uzor: [`FrontSoldier`](../core/gameplay/bodies/soldiers/FrontSoldier.js) sa opcijom `firearm`, [džakovi](../core3d/actor/buildings/SandbagWall.js), svetleći meci [kule](../core/gameplay/bodies/buildings/Tower.js).
  - Gotovo kad: jedinični test: rafal gnezda na 100 m nanosi nekoliko puta više štete od rafala puškara; priča: gnezdo puca na nevidljivu metu, prikovano je, pada.
- [ ] **Bombaš koji baca na voz u pokretu** (Claude)
  - Šta: [`Grenadier`](../core/gameplay/controllers/Grenadier.js) baca tamo gde će meta biti kad bomba padne, a pre bacanja stoji sa podignutom bombom oko sekunde, da ga igrač stigne oboriti. Eksplozija ranjava sve u krugu na platformi. Nemački bombaš već postoji ([`grenadier`](../core3d/actor/derived/ww2/GermanSoldier.js)), a četnički se sklapa sa `withGrenades`.
  - Uzor: `lead` u [Gunner](../core/gameplay/controllers/Gunner.js); [`Grenade`](../core/gameplay/bodies/projectiles/Grenade.js); šteta eksplozije u [Kraljevu](../scenes/kraljevo/Main.js).
  - Gotovo kad: jedinični test: bomba bačena na metu koja ide 6 m/s pada do 2 m od nje, na visini platforme; priča: bombaš baca na nevidljivu metu u pokretu.
  - Zamke: [GrenadeHand](../core/gameplay/bodies/characters/GrenadeHand.js) spušta bombu na tlo po `groundAt`, a ne na pod platforme.
- [ ] **Miner kraj pruge** (Claude)
  - Šta: vojnik kleči kraj šine i postavlja eksploziv, a pada kad ga pogodi rafal; eksploziv je sanduk municije iz [WarDebris](../core3d/actor/buildings/WarDebris.js). Kad i gde voz staje, odlučuje nivo.
  - Gotovo kad: priča: miner kleči, postavlja eksploziv, pada; jedinični test: kutija pogotka klečećeg minera visoka je kao on.
- [ ] **Zakloni pored pruge** (Claude)
  - Šta: svaki zaklon je blok sa visinom, širinom i podatkom propušta li rafal, umesto tabele `covers` u [defence.js](../scenes/ostrelj/defence.js). Složeni trupci i panjevi propuštaju, suhozid ([`createStoneWall`](../core3d/geometry/stoneWall.js)) zadržava, plot i plast sena propuštaju, a štala propušta kroz daske, dok je kamena podloga zadržava; iz prozora štale puca mitraljezac.
  - Uzor: [Sandbags](../core3d/actor/buildings/Sandbags.js), brvnara `cabin` u [TownHouse](../core3d/actor/buildings/TownHouse.js).
  - Gotovo kad: jedinični test za svaki zaklon: rafal prolazi ili staje po materijalu; priča za svaki u [props3d](../catalog/stories/props3d.js).
  - Čeka: 3D modele trupaca, plota, plasta sena i štale; do tada drvo su sanduci (`createCrate`), a štala je brvnara.

Pruga i teren.

- [ ] **Četiri deonice** (Claude)
  - Šta: u šumi nasip i plitki useci, a neprijatelji 40–120 m od pruge, kako kaže KONTEKST (sada 20–30 m); zaravan se vidno penje; usek sa mostom preko potoka; zaselak sa stanicom za vodu. Sada je pruga ravna, na visini 0.
  - Uzor: `heightAt` i `cutAt` u [Main.js](../scenes/ostrelj/Main.js).
  - Gotovo kad: jedinični test: visina pruge raste duž zaravni, a neprijatelji u šumi stoje 40–120 m od nje.
  - Čeka: 3D model drvenog mosta i vodotornja; do tada usek ostaje bez mosta, a stanicu čine burad i brvnara.

Nivo.

- [ ] **Zasede u talasima** (Claude)
  - Šta: zasede iz [defence.js](../scenes/ostrelj/defence.js) postaju grupe sa 10–20 s mira između, a prva je odmah posle prelaza za top. Neprijatelja u minuti ima sve više prema zaseoku; danas je obrnuto, 8,4 u šumi i 3,3 u zaseoku. U šumi su dve grupe Nemaca, na zaravni dve i gnezdo, u useku bombaši, puškari i miner, a u zaseoku četnici i odbrana na stanici; strane se smenjuju.
  - Gotovo kad: test odbrane: prva grupa ustaje u prvih 5 s, između grupa je predah, a neprijatelja u minuti ima više u svakoj sledećoj deonici.
- [ ] **Saborci pucaju i javljaju** (Claude)
  - Šta: borci na platformama gađaju izložene neprijatelje sa [`Defender`](../core/gameplay/controllers/Defender.js), na 2–4 s, sa bleskom i zvukom. Prvi borac pod vatrom grupe viče stranu („Levo!“, „Desno!“, „Iza nas!“) kao poruku. Gore stoji broj živih saboraca, kao u [Kraljevu](../scenes/kraljevo/Main.js) (`scoreUI`). Poruka o zasedi ne traži da se čuva voz, jer voz nema zdravlje.
  - Gotovo kad: jedinični test: borac sa voza obara izloženog neprijatelja na 80 m u nekoliko pucanja; tekstovi su u [texts.js](../scenes/texts.js).
  - Zamke: borci su deca voza, pa su im koordinate lokalne (`riderInWorld`), a nišan se računa iz sveta. Pucanje iz položaja koji borac ima na platformi mora biti u priči partizana.
- [ ] **Stanica za vodu, poslednja odbrana** (Claude)
  - Šta: voz stoji dok uzima vodu i dok ne padnu tri talasa četnika iz kuća, iza plotova, sena i štale; poslednji ima mitraljez u prozoru štale. Kad zaseda padne, voz kreće i nivo je dobijen, kako kaže KONTEKST. Sada stajanje traje stalnih 20 s i niko ne napada; poslednji neprijatelj pada oko 207. sekunde, a ostatak vožnje je prazan.
  - Gotovo kad: test odbrane: voz ne kreće dok je živ ijedan neprijatelj sa stanice, a kreće kad svi padnu.
  - Čeka: zvuk pištaljke lokomotive za polazak, jedan dug i dva kratka; do tada voz kreće bez njega.
- [ ] **Ishod koji se pamti** (Claude)
  - Šta: pobeda kaže koliko je boraca stiglo na front i koliko je neprijatelja palo, kao u Crvenom krstu; poraz kaže uzrok, kao i sada. Bez bodova i rekorda.
  - Gotovo kad: tekstovi su funkcije u [texts.js](../scenes/texts.js) i vide se na [stranici tekstova](../pages/texts.html).
- [ ] **Nova igra počinje za topom** (Claude)
  - Šta: „Play again“ posle poraza počinje borbu za topom, bez 28 s ukrcavanja i polaska; prva igra pušta uvod.
  - Gotovo kad: jedinični test: nova scena Oštrelja posle poraza počinje sa igračem za topom.
  - Zamke: „Play again“ samo pravi novu scenu iste igre ([main.js](../scenes/main.js)), pa scena ne zna da je to nova igra; taj podatak ne sme da ostane u drugim igrama.
- [ ] **Možda: avion napada voz** (Claude)
  - Šta: posle stanice za vodu nemački avion iz [3D bazena](../core3d/aircraft/derived/ww2Aircraft.js), na primer Bf 109, nadleće voz jednom ili dvaput i mitraljira platforme; top ga obara rafalom ispred njega, a oboren se dimi i pada kao [Ju 52](../core/gameplay/bodies/aircraft/Transport.js).
  - Uzor: 2D napad u [Neretvi](../scenes/neretva/AirAttack.js); [ProjectilesModel](../core3d/actor/ProjectilesModel.js).
  - Gotovo kad: jedinični test: avion u napadu prelazi liniju pruge i puca samo u prolazu; priča: napad na nevidljivu metu.
  - Zamke: nijedan 3D avion još ne napada ciljeve na zemlji.

Kraj.

- [ ] **Pravila u KONTEKST-u** (Claude): usvojena pravila rečima u [KONTEKST](KONTEKST.md#partisan-railway), brojevi u kodu; „u razradi“ se briše.
- [ ] **Agent igra nivo** (Claude): skripta u skreč folderu sa pravim modulima igra vožnju kao brz, spor i neaktivan igrač. Brz pobeđuje bez gubitaka, spor pobeđuje uz gubitke, neaktivan gubi pre zaseoka, a svako stajanje se završava. Pregledač samo uz odobrenje vlasnika; posle toga se stavka zatvara.

#### Nije preneto

- Ranjeni saborci koji se povlače u vagon: još jedno stanje i pravilo za mali dobitak, a borci se sada i sami brane.
- Punilac koji vidno menja okvire: nema pokreta za to, a njegov pad se oseti kroz duže punjenje.
- Upravljanje vozom i druga oružja: voz vozi sam, a igrač samo puca ([KONTEKST](KONTEKST.md#partisan-railway)).
- Bodovi, medalje i rekordi: zbir na kraju dovoljan je za ovaj nivo.
- Konjica, kamioni i oklopna kola pored pruge: nema 3D konja ni vozila koje vozi samo.
- Gađanje bombe u letu: teško se vidi, a malo dodaje.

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

[Pop Vlado](../assets/models/character/soldier/winston/README.md) je planinar iz igre prebojen u partizana; uzor mu je Vlado Zečević, pravoslavni sveštenik u partizanima ([fotografije](https://commons.wikimedia.org/wiki/Category:Vlado_Ze%C4%8Devi%C4%87)) (vlasnik, 4. 12. 2026).

- [x] Codex: nacrtano pet `-art.webp` tekstura lica, kose i brade, bluze i pantalona, ranca i ćebeta, i posebne kape sa krstom iznad petokrake, u [folderu modela](../assets/models/character/soldier/winston/); [izvori, promptovi i priprema](../assets/images/sources/partizani/pop-vlado-pixel-art/generation.json). Dodata [Pixel art varijacija u katalogu](../pages/catalog.html#3d/vojnici/partizani/pop-vlado/pixel-art), uz isti model, kostur i animacije, i zasebna varijacija [Partizanska kapa › Pop Vlado](../pages/catalog.html#3d/scenografija/predmeti/partizanska-kapa/pop-vlado) sa istom teksturom. Krst je prenet na stvarni UV prednje strane postojeće kape, a crveni pikseli petokrake ostali isti. Pročitane stvarne UV mape i popunjeni rubovi gde je crtež ostavio prazninu; pregled izbliza sa četiri strane u pregledaču nije rađen.
- [x] Codex, po nalogu vlasnika: lična kapa vezana za sam dodatak kroz izgled `pop-vlado` u [PartisanCap](../core3d/actor/derived/ww2/PartisanCap.js) i [PopVlado](../core3d/actor/derived/ww2/PopVlado.js), isti kao kod zasebnog predmeta; sačuvana oznaka dodatka pri promeni kape. [Test](../tests/unit/wornGear.test.js) istog arta na liku i predmetu, podešavanja i ponovnog stavljanja prošao je u pripremi komita, zajedno sa [navigacijom kataloga](../tests/unit/catalogNavigation.test.js): 29/29.
- [ ] Claude: u [PopVlado.js](../core3d/actor/derived/ww2/PopVlado.js) povezati iste teksture tela kao u Pixel art izgledu [kataloga](../catalog/stories/characters3d.js): `mat_0-winston_backpack.jpg` → `winston/maslinasta-bluza-0-art.webp`, `mat_2-winston_face.jpg` → `winston/winston-face-art.webp`, `mat_3-winston_body.jpg` → `winston/maslinasta-bluza-3-art.webp`, `mat_5-winston_hair.jpg` → `winston/winston-hair-art.webp`, sa oštrim pikselima i bojom same mape. Lična kapa je već povezana kroz dodatak; zadržati njen oblik i položaj, oči, zube, geometriju, kostur i animacije. Proveriti lice, bradu, kapu i položaj oznaka, kragnu, džepove i šavove izbliza sa četiri strane i u pokretu, promenu izgleda i povratak izvornog prikaza, po [dozvolama](DOCS.md).

<a id="ar-32"></a>
### AR-32 · Ju 88 precrtan

[Ju 88](../assets/models/aircraft/junkers-ju-88/README.md) ima najređe slike u katalogu: oko 35 piksela po metru, prema 60–90 kod ostalih aviona sa crtanim slikama, jer su mu ugrađene slike smanjene na 512 px.

- [ ] Codex precrtava slike oštrije, po postojećem razvijanju modela, u bojama Luftwaffe za period (vlasnik, 4. 12. 2026).
- [ ] Nove slike ugraditi u model i proveriti izbliza sa četiri strane.

<a id="ar-33"></a>
### AR-33 · Lica 3D vojnika

Svaki 3D vojnik treba da ima bar dva lica, kao nemački strelac ([lica](../core3d/actor/derived/ww2/GermanSoldier.js)) (vlasnik, 4. 12. 2026).

- [ ] Naći 3D vojnike koji imaju samo jedno lice.
- [ ] Codex crta drugo lice za svakog od njih, preko postojeće slike.
- [ ] Lica uvesti kao izbor za nivoe i katalog i proveriti izbliza.

<a id="ar-35"></a>
### AR-35 · Maršal Tito

Maršal Tito kao varijacija 3D modela SS oficira, prebojenog u Titovu uniformu, na primer za zadatak u Bihaću iz [IG-42](#ig-42).

- [ ] Codex crta Titovu uniformu i lice preko slike SS oficira.
- [ ] Varijacija uvedena u katalog i proverena izbliza.

<a id="ig-50"></a>
### IG-50 · Prirodni nivoi

U nivou se nijedno lice ne ponavlja, a likovi ne izvode iste pokrete u isto vreme; ako koriste iste pokrete, ne počinju ih zajedno.

- [ ] Pravila upisati u [kontekst igara](KONTEKST.md).
- [ ] Svaki nivo proveriti: gde lica nema dovoljno, upisati u TODO potrebne varijacije (uz [AR-33](#ar-33)).
- [ ] Iste animacije likova pokretati u različitim trenucima, na zajedničkom mestu za sve igre.

<a id="ar-36"></a>
### AR-36 · Igrač sa puškom u Crvenom krstu

Precrtava se gotov kadar ruku i puške [savo.png](../assets/images/ui/savo.png), koji [Crveni krst](../scenes/crveni-krst/Main.js) prikazuje preko ekrana kroz [FPSRenderer](../core3d/actor/FPSRenderer.js). Zamena tog kadra ne traži precrtavanje UV tekstura 3D tela.

- [x] Codex: novi [kadar ruku i puške](../assets/images/ui/savo.png), 576 × 280 px, providna pozadina, postavljen na postojeću putanju igre. Po nalogu vlasnika zadržana je samo završna slika; stvarni prompt, poreklo i hash ostaju u [metapodacima](../assets/images/sources/partizani/first-person-rifle/generation.json).
- [x] Codex, po nalogu vlasnika: [FPSRenderer](../core3d/actor/FPSRenderer.js) drži pušku malo ispod slobodnog nišana; iz geometrijski poravnatog položaja pomera je ulevo za četvrtinu bočnog odstupanja prednjeg nišana radi prirodnijeg utiska. Veličina prati visinu prozora, sa rukavom preko donje ivice. Dodat [test poravnanja](../tests/unit/fpsRenderer.test.js) za računar, položeni i uspravni telefon, veliki ekran, mirovanje i kretanje; test nije pokrenut prema [dozvolama](DOCS.md).
- [ ] Claude: prvo razrešiti prijavljeni prekid učitavanja `TypeError: ColorManagement.colorSpaceToWorking is not a function` u [MTLLoader-u](../libs/three/examples/jsm/loaders/MTLLoader.js), pri kreiranju OBJ materijala kroz [loadObj](../core3d/loaders.js). Trenutni [Three core](../libs/three/build/three.core.min.js) r180 sadrži tu funkciju; direktni HTTP zahtevi na portu 8080 vraćaju core, modul i MTLLoader sa očekivanim sadržajem. Keširana starija verzija u pregledaču je pretpostavka, ne potvrđen uzrok: proveriti verziju i `ColorManagement` stvarno učitane sesije, import mapu [početne stranice](../index.html) i keš pre izmene biblioteke. Potvrditi da se OBJ/MTL model učitava i da Crveni krst stiže do prikaza novog kadra; izvršne provere po [dozvolama](DOCS.md).
- [ ] Claude: proveriti novi kadar u [Crvenom krstu](../scenes/crveni-krst/Main.js) i [Rajlovcu](../scenes/rajlovac/Main.js): položaj i providne ivice na telefonu i računaru, nišan, postojeće kretanje i paljbu, kao i skrivanje pri izboru drugog oružja; omogućiti pregled stvarnog kadra u katalogu. Pregledač i testovi nisu pokretani; slediti [dozvole za provere](DOCS.md).

<a id="ig-51"></a>
### IG-51 · Crveni krst bez mina

- [ ] Claude: izbaciti mine iz [nivoa Crveni krst](../scenes/crveni-krst/Main.js) i proveriti da se nivo igra bez njih; ostale nivoe ne menjati.

<a id="ig-52"></a>
### IG-52 · Uništivi reflektori

- [ ] Claude: omogućiti da igrač puškom uništi reflektore u [Crvenom krstu](../scenes/crveni-krst/Main.js), postavljene kroz [CampEnvironment](../scenes/crveni-krst/CampEnvironment.js). Proveriti da pogođeni reflektor trajno prestane da svetli, a ostali nastave da rade.

<a id="ig-53"></a>
### IG-53 · Standardni FPS nišan i punjenje

- [ ] Claude: u [Crvenom krstu](../scenes/crveni-krst/Main.js) i svim ostalim FPS igrama uvesti isti standardni nišan sa indikatorom stvarnog punjenja/spremnosti oružja, kroz zajedničke [FirstPersonView](../core3d/actor/characters/FirstPersonView.js) i [FPSRenderer](../core3d/actor/FPSRenderer.js). Proveriti u svakoj FPS igri da nišan ostaje u centru i da indikator prati punjenje korišćenog oružja.
- [ ] Možda ponovo iskoristiti postojeće rešenje iz [Drvara](../scenes/drvar/Main.js), koje prosleđuje `firearm.readiness` zajedničkom prikazu.

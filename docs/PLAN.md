# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [KONTEKST](KONTEKST.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, Tito pre Bihaća, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| 1 | [EN-03](#en-03) | Brže učitavanje: modeli olakšani i sabijeni, kadar najviše 100.000 trouglova, keš | Claude | 🔄 In progress |
| 2 | [MO-11](#mo-11) | Izabrani STL modeli iz 3d-assets-history: uvoz do kraja, kad je izbor gotov | Claude | 🔄 In progress |
| 3 | [MO-09](#mo-09) | Modeli po potrebi: pre Starta samo prvi kadar, prvo Kraljevo i Crveni krst | Claude | 📋 TODO |
| 4 | [EN-02](#en-02) | Animacije se učitavaju po potrebi, nekoliko sekundi pre upotrebe, i na sporoj vezi | Claude | 📋 TODO |
| 5 | [CK-08](#ck-08) | Provera stanja arhitekture i tehničkog duga | Claude | 📋 TODO |
| 6 | [AR-33](#ar-33) | Povezati gotova lica sa igrama i proveriti izbor | Claude | 🔄 In progress |
| 7 | [IG-50](#ig-50) | Prirodni nivoi: sva lica pre ponavljanja, iste animacije ne kreću zajedno | Claude | 🔄 In progress |
| 8 | [AR-35](#ar-35) | Maršal Tito: oslonac stopala i godina primene | Claude | 📋 TODO |
| 9 | [IG-42](#ig-42) | Bihać Republic: avantura, igrač traži zasedanje AVNOJ-a, usput sreće Tita, završava u rekonstruisanoj dvorani | Claude | 📋 TODO |
| 10 | [IG-44](#ig-44) | Physics-vehicle postaje „Zaplenjeni Kübelwagen”: zaseda, pa poruka štabu pre isteka vremena | Claude | 📋 TODO |
| 11 | [IG-43](#ig-43) | Spomenici kao virtuelni muzej na otvorenom: raspored, novi spomenici, kretanje i pasoš posetioca | Claude | 📋 TODO |
| 12 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |

<a id="todo"></a>
## TODO

<a id="en-03"></a>
### EN-03 · Brže učitavanje 3D scena

Sve 3D scene se predugo učitavaju, a na sporoj vezi igrač odustaje pre Starta. Cilj: svaka igra pre Starta učitava najviše 5 MB, a sve preko toga dinamički, u igri. Nijedan lik nema više od 10.000 trouglova, a cilj je i manje. Nijedan kadar ne sme da crta više od 100.000 trouglova odjednom, bar na mobilnim uređajima; 413.000, koliko ima Oštrelj u borbi, neprihvatljivo je. Modele po potrebi vodi [MO-09](#mo-09), a animacije [EN-02](#en-02).

Izmereno (`npm run load-size`, [TESTING](TESTING.md)), MB pre Starta na disku i preko mreže, sabijeno gzip-om: Kraljevo 15,2 / 9,7, Drvar 12,5 / 9,2, Oštrelj 11,0 / 7,4, Crveni krst 7,5 / 4,1, Rajlovac 6,7 / 3,9, Jablanica 6,0 / 2,4, Bihać 5,3 / 3,2, Spomenici 4,1 / 2,5. Merenje se razlikuje i do 3 MB od pokretanja do pokretanja, jer scene nasumično biraju likove i njihove modele (Oštrelj 9,1–11,8 MB), pa se mera proverava na pojedinačnim fajlovima. Iznad 5 MB su i 2D igre Franjo Kluz 7,0 / 6,5 i Uprising in Montenegro 5,8 / 5,3, gde slike ne postaju manje sabijanjem. U 3D scenama najveći deo su modeli likova.

Istraženo: GitHub Pages šalje fajlove sabijene samo gzip-om, drži ih u kešu pregledača 10 minuta (`max-age=600`), a svako objavljivanje menja oznaku svih fajlova, pa ih igrač tada preuzima ponovo. Kraljevo pre Starta učitava 164 JS modula (2,9 MB) u lancu do 8 nivoa, a [ammo.js](../libs/ammo.js) (1,9 MB) dolazi preko [fizike](../core3d/physics/index.js). Svaka mera se meri pre i posle.

**Crtanje**, od najtežeg kadra:

- [ ] Claude: Oštrelj se na telefonu učitava predugo i zatim koči. Kadar u borbi (probe, desktop, sa senkama) crta oko 270.000 trouglova u 560 poziva. Ostaje: senka sunca (mapa 2048, oko 135.000 trouglova, od toga voz 65.000), borci na vozu (oko 46.000, a oružje 10.000), teren ređi u daljini, daleke jele kao slike, lowpoly četnici iz [AR-39](../assets/models/character/soldier/chetnik-lowpoly/README.md); zatim isto merenje u ostalim 3D scenama. Na telefonu (bez senki) kadar u borbi ima oko 115.000 trouglova: jele 41.000, voz sa borcima 39.000 (lokomotiva 3.000, likovi od 5.500 do 7.000), a kamera već ne crta dalje od magle (170 m). [Pruga](../assets/models/railway/narrow-track/README.md) je decimirana (šine sa 864 na 368 trouglova po komadu), a Koča i Nikoletina sa 7.000 na 3.500 i Radnik na 5.000 trouglova ([OBRADA-3D](OBRADA-3D.md)), pa kadar u borbi na telefonu ima 98.000–101.000.
- [ ] Claude: Kraljevo na telefonu crta 350.000–380.000 trouglova po kadru. Najviše daju zakloni od džakova (bilo je 81.000; [džakovi](../assets/models/props/sandbags/README.md) su smanjeni sa 2.324 na 1.000 trouglova, oko 46.000 manje), nemački vojnici (77.000; [model](../assets/models/character/soldier/german-soldier/) ima oko 7.400 trouglova), lipe (36.000) i vrbe (16.000). Ostaje: smanjiti nemačkog vojnika i mitraljesca [skriptom za FBX likove](../scripts/fbx-decimate.py), daleke vojnike kao slike (stavka ispod) i lipe. Vrbe su samo ukras scene (vlasnik): ako i dalje smetaju, ukloniti ih ili zameniti lakšim drvetom, jer se ne daju smanjiti bez vidljive promene.
- [ ] Claude: Spomenici (138.000) i Physics-vehicle (138.000–144.000) crtaju teren od 130.000–140.000 trouglova, jer se pravi u punoj rezoluciji mape visina (`terrainFromHeightmap`, `createTerrain`); ređa mreža u daljini ili manja rezolucija, uz poređenje snimaka.
- [ ] Claude: Crveni krst crta 115.000–125.000, od toga logor oko 70.000 i nemački vojnik i mitraljezac po 17.000; smanjiti logor i iste likove kao u Kraljevu.
- [ ] Claude: Ratweek (276.000) izmeriti ponovo posle Starta, jer merenje nije uhvatilo igru u toku. Bihać (66.000), Drvar (94.000), Jablanica (95.000–97.000) i Rajlovac (58.000) su ispod granice.
- [ ] Claude: daleki likovi kao 2D slike okrenute ka kameri, kao padobranci u [Drvaru](../core3d/actor/soldiers/ParachutistSprite.js), a 3D model tek izbliza; može biti najveća ušteda u scenama sa mnogo ljudi.
- [ ] Claude: `THREE.LOD` za daleke zgrade, vozila i avione gde kadar i dalje prelazi 100.000 trouglova, sa prostijim modelom ili slikom u daljini.
- [ ] Claude: na dodirnom ekranu ispitati gašenje antialiasinga, jer se crta sa gustinom piksela 1,5 ([OPTIMIZACIJA](OPTIMIZACIJA.md#crtanje)), i da li na sporim uređajima vredi crtati 30 umesto 60 sličica u sekundi; izgled se poredi snimcima, a dobitak merenjem kadra. Probe to ne može da pokaže: Chromium bez ekrana crta Oštrelj i Kraljevo za 3 ms po kadru i sa antialiasingom i bez njega, pa merenje čeka pravi telefon.

**Keš i uslovne mere:**

- [ ] Claude, ako se dobitak izmeri na HTTP/2, kao na GitHub Pages: `modulepreload` spisak po sceni, napravljen skriptom iz grafa uvoza. Proba na lokalnom serveru (HTTP/1.1, najviše 6 veza, 150 ms kašnjenja) nije skratila Kraljevo (16,8 s bez spiska, 17,2 s sa njim) ni Krupanj, jer usko grlo nisu nivoi uvoza nego broj veza.
- [ ] Claude, ako merenje na telefonu pokaže manjak memorije ili seckanje: KTX2/Basis teksture (`KTX2Loader`, `toktx`): smanjuju memoriju grafičke kartice 4–8 puta prema WebP-u, ali preuzimanje obično nije manje.

Ne isplati se sada: esbuild samo za objavljivanje (JS je oko 1 MB od 15–31 MB, a objavljeno bi se razlikovalo od testiranog), WebGPU (još eksperimentalan), Brotli (Pages ga ne nudi). Ni lenji uvoz [ammo.js](../libs/ammo.js): učitavaju ga samo Kraljevo, Jablanica i Physics Vehicle, a sve tri prave fiziku već u pripremi nivoa, pre Starta.

- [ ] Gotovo kad: `npm run load-size` pokazuje najviše 5 MB pre Starta za svaku igru sa naslovne, probe pokazuje najviše 100.000 trouglova u najtežem kadru svake 3D igre sa `--touch`, a scene i dalje izgledaju isto.

<a id="mo-11"></a>
### MO-11 · Modeli iz 3d-assets-history

Vlasnik prvo bira šta treba iz [3d-assets-history](https://github.com/mudroljub/3d-assets-history), pa se izabrano uvozi i sređuje u jednom prolazu, po [OBRADA-3D](OBRADA-3D.md#smanjenje-trouglova) (STL za štampu). U istom prolazu se do kraja sređuju i već uvezeni (Sd.Kfz. 250 i 251, oklopni voz).

- [ ] Claude: Sd.Kfz. 250 i 251 su smanjeni, obojeni (Dunkelgelb) i označeni. Ostaje čisto bojenje guma i gusenica: [stl-to-glb.py](../scripts/stl-to-glb.py) sad seče model po kutiji i prstenu posle smanjenja, ivice su čiste, ali broj trouglova raste sa 7.500 na oko 13.500; smanjiti ga, pa model ponovo provući kroz boje, senke, krstove i Draco i ažurirati README-e.
- [ ] Claude: oklopni voz (lokomotiva BR 57, tender, vagon) je sklopljen i smanjen ([Train](../core3d/actor/derived/Train.js)); ostaju boja, senke u uglovima, oznake i provera voza u celini.
- [ ] Claude: uvesti leFH 18/40 (105 mm) i sovjetski minobacač RM-38 (50 mm) iz `ww2/artillery`.
- [ ] Claude: uvesti iz `ww2/tanks` partizanske prerade M3A3 Stuarta (`Yugoslav tanks`: sa Pak 40 i sa četvorocevnim flakom od 20 mm), Somua S35 sa nemačkom kupolom (`French tanks/SOMUA S35`, 1:100), R35 i Panzer IV.
- [ ] Claude: uvesti iz korena repozitorijuma dve parne tenk-lokomotive bez tendera, `locomotive T3 scale 0.stl` (pruska T3, 43k trouglova) i `locomotive.stl` (veća, 98k), kao lokomotive za obične vozove.
- [ ] Claude: uvesti iz `ww1 between ww2/aircraft` jurišni dvokrilac Henschel Hs 123 (Aprilski rat 1941), od dve verzije u korenu (`Hs_123A1.stl`, `hs_123a.stl`) bolju.
- [ ] Claude: uvesti iz `ww2/armored cars/German armored cars` Kettenkrad (`Kettenkrad+driver.stl`, bez vozača) i radio-kola Sd.Kfz. 232 (`sdkfz232 Pusher-rad`) i Sd.Kfz. 263 (`sdkfz263`).
- [ ] Gotovo kad: svaki izabrani model je u katalogu, smanjen do granice oblika, obojen po istorijskom izvoru, sa README-om.

<a id="mo-09"></a>
### MO-09 · Modeli po potrebi

[Kraljevo](../scenes/kraljevo/Main.js) i [Crveni krst](../scenes/crveni-krst/Main.js) se na telefonu predugo učitavaju na sporoj vezi, pa igrač odustaje; udaljeni objekti treba da se učitavaju u igri, kako ulaze u vidno polje. Merenje je u [EN-03](#en-03); proveru na položenom telefonu daje `npm run mobile-check -- <igra>` ([TESTING](TESTING.md)), uz odobrenje vlasnika jer otvara pregledač.

- [ ] Claude: zajedničko učitavanje modela po potrebi: pre Starta samo ono što se vidi u prvom kadru, ostalo u igri pre nego što uđe u vidno polje, sa prostim zamenskim oblikom dok ne stigne; neuspelo učitavanje se pokušava ponovo, ne ruši nivo. Zajednički kod dobija unit test. Animacije idu po istom pravilu kroz [EN-02](#en-02).
- [ ] Claude: primeniti ga prvo na Kraljevo i Crveni krst, posle određivanja šta im treba od prvog kadra, pa na ostale 3D igre iznad 5 MB.
- [ ] Predlog koji čeka vlasnika: telo lika danas nastaje tek iz učitanog modela, jer mu [makeCharacter](../core3d/actor/characters/makeCharacter.js) uzima veličinu iz mesha, a trajanje radnji i trenutak pucnja iz klipova; zato Kraljevo, čiji borci napreduju linijom po linijom protiv Nemaca postavljenih od početka, ne može da napravi Nemce kasnije bez promene igre. Rešenje: skripta upisuje te mere za svaki model u mali spisak uz modele, telo nastaje odmah iz spiska, a model stiže u igri, dotle zamenski oblik. U Kraljevu (15,5 MB) likovi su oko 4,5 MB FBX-a, a [ammo.js](../libs/ammo.js) 1,9 MB.
- [ ] Gotovo kad: merenje pokazuje koliko je bajtova manje pre Starta u svakoj igri, a igra se igra dok ostatak stiže.

<a id="en-02"></a>
### EN-02 · Animacije po potrebi

Animacije lika se sada učitavaju zajedno sa njegovim modelom ([withClips](../core3d/actor/characters/withClips.js), [models](../core3d/assets/models.js)), pa nivo na početku čeka i one koje pušta tek kasnije ili nikad. Pokret se već može učitati sam i dodati likovima u igri ([ARHITEKTURA](ARHITEKTURA.md#standardna-stanja-aktera)).

- [ ] Claude: nivoi na početku učitavaju samo animacije potrebne od prvog kadra, a ostale po potrebi, ne tek kad treba da se puste, nego nekoliko sekundi ranije, kada nivo zna da dolaze (na primer kad se zaseda ili prepreka pojavi na vidiku). Rok se računa za sporu vezu, pa se animacija traži dovoljno rano da stigne i tada. Zavisi od istog spiska mera kao [MO-09](#mo-09): trajanje radnje i trenutak pucnja tela sada se čitaju iz klipova.

<a id="ck-08"></a>
### CK-08 · Arhitektura i tehnički dug

Pre novih igara, posle olakšanja i učitavanja po potrebi, jer ti poslovi menjaju zajednički kod koji se proverava.

- [ ] Claude: pregledati zajednički kod (`core/`, `core3d/`, `ui/`, `catalog/`) prema [ARHITEKTURA](ARHITEKTURA.md): da li se dokument i kod slažu, dupliran kod na tri i više mesta, mrtav kod, delovi koji rade dva posla, preskočeni ili zastareli testovi, izuzeci u ESLint-u.
- [ ] Claude: ono što jasno proizlazi iz pravila ispraviti odmah, sa testovima po [TESTING](TESTING.md); veće prepravke upisati kao zasebne stavke ovog plana, sa razlogom i cenom.
- [ ] Gotovo kad: ARHITEKTURA opisuje stvarni kod, `npm run verify` prolazi, a spisak preostalog duga je u planu.

<a id="ar-33"></a>
### AR-33 · Povezivanje gotovih lica

Obim je korišćenje već nacrtanih lica iz [kataloga](../catalog/stories/characters3d.js), bez novog crtanja. Neprihvaćeno [lice oficira sa brkovima](../assets/images/sources/nemci/ss-officer-face-02/README.md) ostaje sačuvano, ali se ne koristi u igrama kao odobren izgled.

- [ ] Claude: dovršiti korišćenje gotovih lica u igrama, uključujući dodatna lica koja su još samo u katalogu; raspodelu sprovesti kroz [IG-50](#ig-50). Za izbor i mape polaziti od postojećih kataloških podataka, [partisanLooks](../core3d/actor/derived/ww2/partisanLooks.js), [Chetnik](../core3d/actor/derived/ww2/Chetnik.js), [ChetnikSubara](../core3d/actor/derived/ww2/ChetnikSubara.js), [ssRiflemanLook](../core3d/actor/derived/ww2/ssRiflemanLook.js), [ssGunnerLook](../core3d/actor/derived/ww2/ssGunnerLook.js) i [GermanLowpoly](../core3d/actor/derived/ww2/GermanLowpoly.js). Već povezano ne prepravljati bez potrebe.
- [ ] Claude: proveriti izbor svih pripremljenih lica i vraćanje prvobitnog kroz postojeće uniforme, oznake i oružja, učitavanje mapa i pokret glave. Sačuvati istu odeću, šubare i kape, opremu, modele, kosture i klipove; provere prema [dozvolama](DOCS.md).

<a id="ig-50"></a>
### IG-50 · Prirodni nivoi

U nivou likovi istog modela nose sva njegova lica pre nego što se neko ponovi ([ART](ART.md#3d)), a likovi ne izvode iste pokrete u isto vreme ([ARHITEKTURA](ARHITEKTURA.md#standardna-stanja-aktera)). Različita lica sada dodeljuju Kraljevo (četnicima), Kraljevo, Crveni krst i Rajlovac (SS strelcima, SS mitraljescima i nemačkim strelcima, redom), Drvar (padobrancima, oba lica nemačkog strelca) i Jablanica (Italijanima); u Oštrelju su svi neprijatelji lowpoly, nemački strelci naizmence u dve uniforme, a četnici sa jednim licem. Partizani u Oštrelju smeju po dvojica da nose istu odeću, jer ih je mnogo (vlasnik).

- [ ] Claude: kako [AR-33](#ar-33) daje lica, rasporediti lica redom gde se modeli ponavljaju: Drvar (kolona; branioci dvorišta već nose sedam različitih izgleda), Oštrelj (osam boraca na dva lica), Crveni krst i Rajlovac (oficir je još jedini sa jednim licem, jer lice sa brkovima nije odobreno), Bihać (sedam nasumičnih od četiri partizana) i Jablanica (partizani; dvaput lice sa brkovima).

<a id="ar-35"></a>
### AR-35 · Maršal Tito

Tito za susret u Bihaću iz [IG-42](#ig-42), u izgledu iz novembra 1942.

[Odvojeni crteži odeće, oznaka i lica](../assets/images/sources/partizani/tito-1944/README.md) povezani su i pregledani u katalogu. Ograničenja kroja i istorijskih uzora zabeležena su uz art.

Pripremljen je i zaseban [nizakopoligonalni model](../assets/models/character/soldier/marsal-tito/README.md), sa istim teksturama, promenjenom glavom i kratkom bluzom. Njegov opis u katalogu koristi postojeće prilagođavanje zajedničkih klipova kosturu.

Claude treba da proveri i oslonac ove izvedenice kroz prelaze: sa postojećim `motionHips` prilagođavanjem izmereno je najmanje Y ≈ −0,0011 m u stajanju, −0,0099 m u hodu i −0,0232 m u trčanju; salutiranje ostaje oko −0,001 m. Merenja su sačuvana u pripremi modela; doterivanje zajedničkog prilagođavanja klipova ostaje deo zadatka ispod.

- [ ] Claude: prilagoditi zajedničke animacije modelu [NaziOfficer](../core3d/actor/derived/ww2/NaziOfficer.js), koji koriste i SS oficir i maršalska varijacija. Izmereni đonovi u početnoj pozi su na Y ≈ 0,00014 m, ali `Standing Idle` ih spušta na −0,073 m, `Dwarf Idle` na −0,110 m; `Walk` doseže −0,027 m, `Pistol Walk` −0,104 m, `Running` −0,019 m, `Pistol Run` −0,094 m, `Salute` −0,020 m. Telo i koren prikaza ostaju na Y=0, bez podizanja. Proveriti razliku kostura i podešavanje `motionHips` kroz postojeće `fittedClips/groundClips` u [učitavaču](../core3d/loaders.js); model trenutno nema to prilagođavanje. Ne rešavati jednim proizvoljnim podizanjem za sve klipove. Proveriti stvarne deformisane đonove kroz ceo ciklus golorukog i naoružanog stajanja, hoda, trčanja i salutiranja, uključujući prelaze; sačuvati oslonac posle smrti i obe uniforme. Dijagnoza je izmerena na modelu u pregledaču, bez menjanja arta ili koda.
- [ ] Claude: pre primene u nivou uskladiti godinu prikaza sa [uzorima iz 1944](references/ww2-yu/tito/README.md); pripremljenu maršalsku kombinaciju iz [kataloga](../catalog/stories/characters3d.js) ne prenositi u raniji Bihać bez rešavanja vremenskog okvira.

<a id="ig-42"></a>
### IG-42 · Scena Bihać Republic

Scena iz grupe Others na naslovnoj ([scena](../scenes/bihac/), [kontekst](KONTEKST.md#bihać-republic)); obim dorade dogovara vlasnik.

Zadatak: avantura u kojoj igrač po oslobođenom Bihaću traži gde se održava zasedanje AVNOJ-a; igra se završava kada uđe u dvoranu u kojoj je sednica, istorijski rekonstruisanu.

- [ ] Claude: igrač usput pita razne likove, koji ga upućuju dalje, i rešava sporedne zadatke; bez borbe.
- [ ] Claude: kurir zamoli igrača da odnese izveštaj u Vrhovni štab, gde igrač slučajno zatekne Tita ([AR-35](#ar-35)), u izgledu vrhovnog komandanta iz novembra 1942, bez maršalskih oznaka (maršal od 1943); Tito mu kaže gde je zasedanje, što je poslednji trag pre dvorane.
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

Scena iz grupe Others na naslovnoj ([scena](../scenes/spomeniks/)) postaje virtuelni muzej na otvorenom, u kom posetilac obilazi najpoznatije jugoslovenske spomenike. Ispod je predlog; spomenici, tekstovi koje igrač čita i elementi igre čekaju vlasnikovu odluku.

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

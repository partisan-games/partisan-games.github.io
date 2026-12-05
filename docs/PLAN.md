# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [KONTEKST](KONTEKST.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| | **[TODO](#todo)** | | | |
| 1 | [IG-47](#ig-47) | Oštrelj: posle ukrcavanja igrač brani voz za protivavionskim topom | Claude, Codex | 🔄 In progress |
| 2 | [IG-42](#ig-42) | Razraditi scenu Bihać Republic | Vlasnik, Claude | 📋 TODO |
| 3 | [IG-43](#ig-43) | Razraditi scenu Spomenici | Vlasnik, Claude | 📋 TODO |
| 4 | [IG-44](#ig-44) | Razraditi scenu physics-vehicle | Vlasnik, Claude | 📋 TODO |
| 5 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |
| 6 | [AR-31](#ar-31) | Pop Vlado precrtan po uzoru, Vladi Zečeviću | Vlasnik | 🔄 In progress |
| 7 | [AR-33](#ar-33) | Bar dva lica za svakog 3D vojnika; prvo nemački neprijatelji | Codex, Claude | 🔄 In progress |
| 8 | [AR-35](#ar-35) | Možda: maršal Tito kao varijacija SS oficira | Codex, Claude | 📋 TODO |
| 9 | [IG-50](#ig-50) | Prirodni nivoi: lica se ne ponavljaju, iste animacije ne kreću zajedno | Claude | 🔄 In progress |
| 10 | [AR-37](#ar-37) | Nova nemačka varijacija Panharda 178 po sačuvanim uzorima | Codex, Claude | 📋 TODO |
| 11 | [EN-02](#en-02) | Animacije se učitavaju po potrebi, nekoliko sekundi pre upotrebe, i na sporoj vezi | Claude | 📋 TODO |
| 12 | [EN-03](#en-03) | Sve 3D scene se učitavaju brže: manji modeli i teksture, modeli i animacije po potrebi | Claude | 📋 TODO |
| 13 | [AR-38](#ar-38) | Vagoni sa manje trouglova | Claude | 📋 TODO |
| | **[Mobilno testiranje](#mobilno)** | | | |
| 14 | [MO-09](#mo-09) | Kraljevo i Crveni krst: brži početak na sporoj vezi | Claude | 📋 TODO |

<a id="todo"></a>
## TODO

<a id="ig-47"></a>
### IG-47 · Oštrelj: odbrana voza

[Oštrelj](../scenes/ostrelj/Main.js) je posle uvoda nivo po [razradi igre](KONTEKST.md#partisan-railway); ostaje:

- [ ] **Čeka modele** (Codex, Claude): 3D modele trupaca, panja, plota, plasta sena i štale ([LineCover](../core3d/actor/buildings/LineCover.js) ih do tada crta prostim oblicima, a štalu kao brvnaru); drveni most preko potoka u useku; vodotoranj (do tada drveni rezervoar na stubovima, `waterStation` u sceni).
- [ ] **Zvuci okruženja** (Claude)
  - Šta: u uvodu vetar kroz jele i ptice, koraci borca koji kasni po šljunku, pištaljka lokomotive na polasku (jedan dug i dva kratka), dahtanje pare koje se ubrzava s vozom, kloparanje točkova i klicanje mase uz pozdrav; u borbi, ispod pucnjave, vetar, točkovi i para.
  - Izvori: imamo [vetar](../assets/sounds/wind.mp3) i [korake po šljunku](../assets/sounds/footstep-gravel-01.mp3); ostalo Claude sam bira i preuzima kao CC0 snimke sa Wikimedia Commons i OpenGameArt, ili umanjen MP3 pregled sa Freesounda, jer original traži nalog (vlasnik); priprema i poreklo idu u [SOURCES](../assets/sounds/SOURCES.md).
  - Zamke: uvod ide pre Starta, a [AudioSession](../core/io/audio/AudioSession.js) pre Starta pušta samo neprostorne zvukove menija (`beforeStart`), pa zvuk uvoda traži izmenu zajedničkog zvuka, uz jedinični test.
- [ ] **Igrivo na dodirnom ekranu** (Vlasnik, Claude)
  - Sada: prst prevučen preko ekrana okreće top, a dugme dole desno puca dok se drži; strelica nema, jer topdžija ne hoda. Toplota cevi se vidi ispod nišana, a oznake na ivicama ekrana pokazuju neprijatelje.
  - Vlasnik odlučuje o predlogu: ostaje ovako, jer jedno prevlačenje preko celog položenog telefona okreće top za oko 200°, pa se neprijatelj s druge strane pruge stiže jednim potezom.
- [ ] **Možda: puškomitraljez umesto Flakvierlinga** (Claude)
  - Šta: igrač brani voz puškomitraljezom na platformi, kao [puškomitraljezac na kuli u Jajcu 1943](https://sh.wikipedia.org/wiki/Datoteka:Puskomitraljezac_na_kuli_Jajce_1943.jpg). Njegov metak ne obara čoveka kao metak od 20 mm (60 prema 150 štete, na 100 zdravlja), a okvir mu je manji, pa je borba teža i rafal kraći; protiv aviona je slabiji. Pogled iz prvog lica sa mitraljezom postoji u [Drvaru](../scenes/drvar/WeaponView.js).
- [ ] **Možda: avion napada voz** (Claude)
  - Šta: posle stanice za vodu nemački avion iz [3D bazena](../core3d/aircraft/derived/ww2Aircraft.js), na primer Bf 109, nadleće voz jednom ili dvaput i mitraljira platforme; top ga obara rafalom ispred njega, a oboren se dimi i pada kao [Ju 52](../core/gameplay/bodies/aircraft/Transport.js). Pobeda bi tada došla posle njega, a ne pri polasku sa stanice.
  - Uzor: 2D napad u [Neretvi](../scenes/neretva/AirAttack.js); [ProjectilesModel](../core3d/actor/ProjectilesModel.js).
  - Gotovo kad: jedinični test: avion u napadu prelazi liniju pruge i puca samo u prolazu; priča: napad na nevidljivu metu.
  - Zamke: nijedan 3D avion još ne napada ciljeve na zemlji.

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

[Pop Vlado](../assets/models/character/soldier/winston/README.md) je planinar iz igre prebojen u partizana; uzor mu je Vlado Zečević, pravoslavni sveštenik u partizanima ([fotografije](https://commons.wikimedia.org/wiki/Category:Vlado_Ze%C4%8Devi%C4%87)) (vlasnik). Igra ga prikazuje u pixel art teksturama ([PopVlado.js](../core3d/actor/derived/ww2/PopVlado.js)), sa ličnom kapom; prebojen planinar ostaje izgled u [katalogu](../catalog/stories/characters3d.js).

- [ ] Vlasnik: izbliza sa četiri strane i u pokretu proveriti lice, bradu, kapu i položaj oznaka, kragnu, džepove i šavove, i promenu izgleda u katalogu.

<a id="ar-33"></a>
### AR-33 · Lica 3D vojnika

Svaki 3D vojnik treba da ima bar dva lica; prioritet su SS strelac i SS mitraljezac, kao dva najčešća neprijatelja (vlasnik). Obojici je dodat [po treći lik](../assets/images/sources/nemci/ss-faces-03/README.md), `Stariji` strelcu i `Mlađi` mitraljescu; strelcu zatim i [četvrti lik `Mlađi`](../assets/images/sources/nemci/ss-rifleman-face-04/README.md), kroz postojeći izbor `Lik`. Nova lica obavezno crtati prema konkretnoj fotografiji i potkrepljenim bojama po [trajnom pravilu arta](ART.md); [sačuvani fotografski uzori](references/ww2-yu/nemacka-lica/README.md).

- [ ] Preostali modeli iz biblioteke i druge vojske nisu trenutni prioritet; nastaviti po narednom nalogu vlasnika, uz iste modele i uniforme.
- [ ] Sačuvani popis za kasniji rad: sovjetski partizan, partizan (nišandžija i lowpoly), izgledi `strelac`, `smedji`, `mitraljezac` i `snezna` iz [partisanLooks](../core3d/actor/derived/ww2/partisanLooks.js), kao i agent. Koča i radnik imaju dodatna lica samo u katalogu. Pre crtanja proveriti stvarni izbor lica na modelu, da se ne ponavlja već urađen art; raspodelu lica u nivoima povezati sa [IG-50](#ig-50).
- [ ] Claude: povezati [dva nacrtana lica četničkog mitraljesca](../assets/images/sources/cetnici/cetnik-subara-faces-02-03/README.md). [Podaci za izbor](../assets/images/sources/cetnici/cetnik-subara-faces-02-03/catalogue-registration.json): `Lik → Prvobitno/Oštrije lice/Punije lice`; mape `soviet-partisan/cetnik-faces/face-angular.webp` i `face-full.webp`, materijal `TexMap`. [ChetnikSubara.js](../core3d/actor/derived/ww2/ChetnikSubara.js) trenutno u `subaraLooks` prima samo boolean i učitava jednu mapu; proširiti izbor i proslediti ga iz stavke `cetnik-subara-3d` u [katalogu](../catalog/stories/characters3d.js). Sačuvati pripremu šubare i kokarde, bradu, shader uniforme, MG34, rig i klipove; promena lica ne sme menjati odeću. Pune nove mape su za Pixel art; sačuvati Osnovna izgled i jasno rešiti dostupnost novih lica uz njega. Proveriti sva tri lica na modelu, vraćanje prethodnog, prelazak između izgleda i pokret glave prema [dozvolama](DOCS.md), pa povezati raspodelu u igrama sa [IG-50](#ig-50). Codex je pripremio art; izbor još nije dostupan u katalogu.
- [ ] Četnički strelac: [dva ponovo nacrtana lica](../assets/images/sources/cetnici/cetnik-strelac-faces-02-03/redraw-02/README.md), `Lik → Prvobitno/Mlađi/Mršaviji`, sa paletom usklađenom sa prvobitnom glavom, upisana u postojeći katalog uz `Osnovna` i `Pixel art`; prikaz čeka vlasnikov pregled. Claude: povezati `cetnik/cetnik-strelac-pixel-art/face-young-v2.webp` i `face-lean-v2.webp` na materijal `skin` kroz [Chetnik.js](../core3d/actor/derived/ww2/Chetnik.js), pa raspodeliti lica u Oštrelju i Kraljevu prema [IG-50](#ig-50). Sačuvati bradu, šubaru, oči, uniformu i animacije; proveriti učitavanje, vraćanje prvobitnog lica i pokret prema [dozvolama](DOCS.md).
- [ ] Codex: proveriti u katalogu novo [lice Strelca](../assets/images/sources/nemci/german-lowpoly-face-02/README.md), `Lik → Prvobitno/Mlađi`, uz sve tri uniforme i postojeće izbore oznaka. Izvor je [fotografija iz 1943](references/ww2-yu/nemacka-lica/README.md); slika je dobijena tekstualnim zahtevom bez priloga i upisana maskom samo lica, uz sačuvane ostale piksele. Proveriti vraćanje prvobitnog izgleda i iste uniforme i oznake kroz promenu lica, po dozvolama za pregled u pregledaču; provera u pokretu ostaje Claude-u.
- [ ] Pregled kataloga radi vlasnik, po svom izričitom nalogu: SS strelac `Prvobitno/Obrijan/Stariji/Mlađi`, SS mitraljezac `Novo/Prvobitno/Mlađi`; oba uz tri uniforme i postojeće izbore oznaka, mitraljezac i uz svoja oružja. Codex odgovara za povezivanje svakog novog lica u postojeći izbor `Lik`.
- [ ] SS oficir: odloženo na vlasnikov nalog. [Lice sa brkovima](../assets/images/sources/nemci/ss-officer-face-02/README.md) nije prihvaćeno; ne povezivati ga sa igrama kao odobren izgled.
- [ ] Claude: omogućiti korišćenje četiri lica SS strelca i tri lica SS mitraljesca u igrama kroz [SSSoldier.js](../core3d/actor/derived/ww2/SSSoldier.js), [ssRiflemanLook.js](../core3d/actor/derived/ww2/ssRiflemanLook.js) i [ssGunnerLook.js](../core3d/actor/derived/ww2/ssGunnerLook.js), uz raspodelu u [Kraljevu](../scenes/kraljevo/Main.js), [Rajlovcu](../scenes/rajlovac/Main.js) i [Crvenom krstu](../scenes/crveni-krst/Main.js). Strelac: `nazi/faces/clean-shaven.webp`, `nazi/faces/face-mature.webp` i `nazi/faces/face-young.webp` na `mat_17-322DF360.jpg`; mitraljezac: `german-machine-gunner/german-heavy-pixel-art/face-young.webp` na `mat_6-3359EFA0.jpg`, uz postojeće prve dve mape lica i očiju. Katalog već prosleđuje nove mape kroz `face`. Sačuvati propisane uniforme, oznake, kostur i klipove; proveriti izbor svih lica, vraćanje izvornog, pokret vrata i učitavanje WebP, prema [dozvolama](DOCS.md).

<a id="ar-35"></a>
### AR-35 · Maršal Tito

Maršal Tito kao varijacija 3D modela SS oficira, prebojenog u Titovu uniformu, na primer za zadatak u Bihaću iz [IG-42](#ig-42).

[Sačuvani uzori](references/ww2-yu/tito/README.md): ratni snimak sa Visa u junu 1944, krupniji prikaz lica i šapke iz DEPO priloga i muzejska uniforma modela 1944. Pre primene u ranijem periodu razjasniti godinu prikaza; odvojiti ratni izgled od muzejskih boja i izloženih odlikovanja.

- [ ] Codex crta Titovu uniformu i lice preko slike SS oficira.
- [ ] Varijacija uvedena u katalog i proverena izbliza.

<a id="ig-50"></a>
### IG-50 · Prirodni nivoi

U nivou se nijedno lice ne ponavlja ([ART](ART.md#3d)), a likovi ne izvode iste pokrete u isto vreme ([ARHITEKTURA](ARHITEKTURA.md#standardna-stanja-aktera)). Različita lica sada dodeljuju samo Oštrelj (nemačkim strelcima) i Jablanica (Italijanima).

- [ ] Claude: kako [AR-33](#ar-33) daje lica, dodeliti različita lica gde se ponavljaju: Drvar (branioci dvorišta i kolona; padobrancima se lica samo smenjuju, jer se vide izdaleka), Oštrelj (18 nemačkih strelaca na četiri kombinacije, 20 četnika, osam boraca na dva lica), Crveni krst i Rajlovac (po deset stražara nasumično od četiri–pet modela), Kraljevo (25 nemačkih strelaca istog modela, po dva četnika), Bihać (sedam nasumičnih od četiri partizana) i Jablanica (partizani; dvaput lice sa brkovima).

<a id="ar-37"></a>
### AR-37 · Nemački Panhard 178

- [ ] Codex: nacrtati novu nemačku varijaciju [postojećeg modela](../assets/models/vehicle/armored-car/panhard-178/README.md) po [sačuvanoj fotografiji i galeriji ICM 35374](references/ww2-yu/panhard-178/README.md), uz očuvan postojeći izgled. Novi crtež praviti na čistom UV šablonu, bez prenošenja stare francuske šare; periodsku boju uzeti iz projektne baze, a krstove poravnati prema izabranom uzoru. Ne pripisivati nepotvrđenu jedinicu, mesto ili broj; geometriju ne menjati. Sačuvati poreklo i dodati izgled u postojeću stavku kataloga.
- [ ] Claude: ako nova varijacija traži dopunu logike izbora u [katalogu vozila](../catalog/stories/vehicles3d.js) ili [bazenu](../core3d/actor/derived/ww2Vehicles.js), povezati novi art bez promene postojećeg izgleda. Proveriti promenu varijacije, povratak prethodnog prikaza, oznake i UV šavove iz više uglova, pokretne delove i faze oštećenja, po postojećim dozvolama za provere.

<a id="en-02"></a>
### EN-02 · Animacije po potrebi

Animacije lika se sada učitavaju zajedno sa njegovim modelom ([withClips](../core3d/actor/characters/withClips.js), [models](../core3d/assets/models.js)), pa nivo na početku čeka i one koje pušta tek kasnije ili nikad (vlasnik). Pokret se već može učitati sam i dodati likovima u igri ([ARHITEKTURA](ARHITEKTURA.md#standardna-stanja-aktera)).

- [ ] Claude: nivoi na početku učitavaju samo animacije potrebne od prvog kadra, a ostale po potrebi, ne tek kad treba da se puste, nego nekoliko sekundi ranije, kada nivo zna da dolaze (na primer kad se zaseda ili prepreka pojavi na vidiku). Rok se računa za sporu vezu, pa se animacija traži dovoljno rano da stigne i tada (vlasnik).

<a id="en-03"></a>
### EN-03 · Brže učitavanje 3D scena

Sve 3D scene se predugo učitavaju, a na sporoj vezi igrač odustaje pre Starta (vlasnik). Konkretni slučajevi su Kraljevo i Crveni krst ([MO-09](#mo-09)); animacije po potrebi vodi [EN-02](#en-02).

Izmereno (`npm run load-size`, [TESTING](TESTING.md)), MB pre Starta, posle prelaska zajedničkih animacija u GLB ([OBRADA-3D](OBRADA-3D.md#novi-mixamo-pokret)): Kraljevo 31,3 (modeli 20,6, teksture modela 4,7), Drvar 26 (modeli 15,8, teksture modela 6,9), Oštrelj 23 (modeli 16,2), Crveni krst 15,5 (modeli 8,1, teksture modela 3), Jablanica 13,3, Bihać 11,1, Rajlovac 10,8, Spomenici 4,9; 2D igre do 11,6. Najveći deo su sada modeli. Modeli prelaskom iz FBX u GLB ne dobijaju ništa (5,7 prema 6 MB za četiri najveća).

- [ ] Claude: smanjiti modele i teksture: manje rezolucije tekstura po veličini na ekranu, uklanjanje nekorišćenih delova, manje trouglova gde se ne vidi razlika; izgled prihvaćenog arta ostaje isti ([ART](ART.md)).
- [ ] Claude: dinamičko učitavanje modela u scenu: pre Starta samo ono što se vidi u prvom kadru, ostalo u igri pre nego što uđe u vidno polje, sa prostim zamenskim oblikom dok ne stigne; neuspelo učitavanje se pokušava ponovo, ne ruši nivo. Zajednički kod dobija unit test.
- [ ] Claude: dinamičko učitavanje animacija u sam model, po [EN-02](#en-02).
- [ ] Claude: istražiti ostale tehnike i za svaku proceniti dobitak prema ceni za ovaj projekt bez build koraka: na primer sažimanje geometrije (Draco, meshopt), sažete GPU teksture (KTX2/Basis), nivoe detalja (LOD), deljenje i keširanje istih modela i tekstura, keš pregledača i service worker za ponovne posete, učitavanje u pozadini dok je otvoren uvodni prozor. Predlog sa izmerenim dobicima ide vlasniku pre izrade.
- [ ] Gotovo kad: merenje pokazuje kraće čekanje do Starta u svakoj 3D sceni sa naslovne, a scene i dalje izgledaju isto.

<a id="ar-38"></a>
### AR-38 · Lakši vagoni

Vagoni imaju previše trouglova za svoj izgled (vlasnik): Teretni vagon 7.689, Drveni vagon 7.632, Rudni vagon 6.178 i Četvoroosovinski 4.330, a cela [Proleterka](../assets/models/vehicle/train/proleterka/README.md) 2.866; Niska platforma ima 1.814.

- [ ] Claude: redom, svakom obrisati strane koje se ne vide (kao u [slici modela napravljenog u Blenderu](OBRADA-3D.md#slika-modela-napravljenog-u-blenderu)), pa ga smanjiti na najviše 2.500 trouglova [decimacijom](OBRADA-3D.md#smanjenje-trouglova); izgled se poredi snimcima pre i posle, a trouglovi i veličina upisuju u README modela.

<a id="mobilno"></a>
## Mobilno testiranje

Nalazi vlasnika sa telefona, posle igranja sa naslovne. Zajednički kod (`core/`, `ui/`) dobija unit test, a ispravljen kvar test koji bez ispravke pada. Za proveru na položenom telefonu postoji `npm run mobile-check -- <igra>` ([TESTING](TESTING.md)), uz odobrenje vlasnika jer otvara pregledač.

<a id="mo-09"></a>
### MO-09 · Brži početak na sporoj vezi

[Kraljevo](../scenes/kraljevo/Main.js) i [Crveni krst](../scenes/crveni-krst/Main.js) se predugo učitavaju na sporoj vezi, pa igrač odustaje; udaljeni objekti treba da se učitavaju u igri, kako ulaze u vidno polje (vlasnik).

Merenje je u [EN-03](#en-03): Kraljevo 31,3 MB, Crveni krst 15,5 MB.

- [ ] Claude: odrediti šta je u obe igre potrebno od prvog kadra.
- [ ] Claude: pre Starta učitati samo blisko okruženje i likove prvog kadra; udaljene zgrade i objekte učitavati u igri pre nego što uđu u vidno polje, sa prostim zamenskim oblikom dok ne stignu. Animacije idu po istom pravilu kroz [EN-02](#en-02).
- [ ] Gotovo kad: merenje pokazuje koliko je bajtova manje pre Starta u svakoj igri, a igra se igra dok ostatak stiže.

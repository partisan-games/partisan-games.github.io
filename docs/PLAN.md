# PLAN

Trajni spisak otvorenih poslova i ideja; završene stavke se uklanjaju, ovaj dokument ostaje.

**Status:** 📋 TODO · 🔄 In progress · ⛔ Blocked · ✅ Done.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| | **[TODO](#todo)** | | | |
| 1 | [IG-34](#ig-34) | Napraviti vernu scenu i igru opsade Kraljeva po dogovorenom scenariju | Vlasnik, Claude, Codex | 🔄 In progress |
| 2 | [AR-02](#ar-02) | Nacrtati standardna stanja koja nedostaju 2D akterima | Codex | 📋 TODO |
| 3 | [AR-04](#ar-04) | Vratiti realističan stil 2D likova, preteći izgled okupatora i istorijske uniforme | Codex | 📋 TODO |
| 4 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |
| 5 | [IG-39](#ig-39) | Partizanski Spitfire umesto Poteza u Trieste Operation | Codex, Claude | 📋 TODO |
| 6 | [IG-40](#ig-40) | Pregledati i po potrebi dovršiti započetu standardnu smrt 2D aviona | Claude | 📋 TODO |


## Održavanje plana

Ovo je spisak otvorenih poslova, bez istorije. Urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [KONTEKST](KONTEKST.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

<a id="todo"></a>
## TODO

<a id="ig-34"></a>
### IG-34 · Scenario opsade Kraljeva

Okvir, logika i izvori su u [KONTEKST](KONTEKST.md#siege-of-kraljevo), a izgled grada u [istraživanju](ISTORIJA.md#kraljevo-oktobar-1941--polazište-za-siege-of-kraljevo).

- [ ] Claude: povezati [pripremljeni model suda](../assets/models/building/town/kraljevo-court/README.md) u [sceni Kraljeva](../scenes/3d-tank/kraljevo.js) umesto privremenog `courtKind = 'building'`. Art je u katalogu: uklonjeni su italijanska tabla i njeno ispupčenje, sačuvani prozori, luk, vrata, UV i razmera od 10 m visine. Registrovati novu vrstu zgrade u [TownHouse](../core3d/actor/buildings/TownHouse.js), sačuvati položaj i ugao na trgu i proveriti oslonac, sudare i izgled iz prilazne ulice; originalni model `building` ostaje za druge potrošače. Ovo je tipska adaptacija, ne dokumentovana rekonstrukcija stvarnog suda 1941.

<a id="ar-02"></a>
### AR-02 · Standardna stanja 2D aktera

Pregled 2D kataloga prema [standardnim stanjima](ARHITEKTURA.md#standardna-stanja-aktera): ovim akterima nedostaju nacrtani klipovi. Crteži idu po [pravilima arta](ART.md), bez improvizovanih oblika.

- [ ] Claude: u postojeću pripremu [klečanja](../assets/images/sources/talijani/ustanak-strelac/prepare.py) i [hoda](../assets/images/sources/talijani/ustanak-strelac/walk/prepare.py) uključiti završno ujednačavanje razmere iz [metapodataka](../assets/images/sources/talijani/ustanak-strelac/scale-alignment/generation.json), da ponovno pokretanje ne vrati stare prekrupne poze. Završni atlasi i tačka pucnja već su pripremljeni; proveriti očuvanje reda hoda, oslonca i identičnih krajnjih poza `crouch` → `standUp` → `idle`. Codex ne menja skripte.
- [ ] Pregledati sve aktere u katalogu i dodati efekat pucanja svima kojima nedostaje: kratak zaseban bljesak na stvarnom vrhu cevi, usklađen sa trenutkom pucnja, pogledom i smerom. Koristiti postojeće efekte igre i zajednički kod za igru i katalog, bez ponavljanja po akterima; razlike zadavati podacima. Bljesak nije deo crteža aktera.

<a id="ar-04"></a>
### AR-04 · Realistični likovi i istorijske uniforme

Vizuelni pregled povezanih 2D atlasa pokazuje neujednačen stil: deo likova ima glatka bezizražajna lica, zdepaste oblike, šake bez anatomije i predebele konture. Nemački i italijanski okupatori treba da deluju ozbiljno, zlokobno i preteće kroz odraslo lice, pogled i borbeni stav, uz meru iz [pravila arta](ART.md#stil). Uniforme moraju biti prepoznatljivi istorijski kompleti, sa odgovarajućim vidljivim oznakama. Ovo su nalazi pregleda reprezentativnih poza pešadije i posada, ne tvrdnja da su pregledani svi kadrovi ili ceo 3D art.

**Prvo precrtavanje:**

- [ ] **Italijanski strelac:** [bočni](../assets/images/game-ready/vojnici/italijanski-strelac-sprites.webp) i [prednji](../assets/images/game-ready/vojnici/italijanski-strelac-spreda.webp) prikaz, [stajanje](../assets/images/game-ready/vojnici/italijanski-strelac-standing.webp) i ostali povezani `italijanski-strelac-*` atlasi. Okruglo mladoliko lice, uprošćene šake, pune plohe i debela kontura daju previše pitom izgled. Nacrtati odraslog vojnika sa čvrstim pogledom, prirodnim hvatom i naborima odeće; uskladiti M33 i oznake italijanske kraljevske vojske. Obuhvatiti oba pogleda, stajanje, čučanj, kretanje, podizanje, napad, pogodak i smrt; sačuvati već usklađenu razmeru i oslonce.
- [ ] **Italijanski zastavnik:** [osnovni atlas](../assets/images/game-ready/vojnici/italian-bearer.webp), [radnje](../assets/images/game-ready/vojnici/italian-bearer-actions.webp) i [pogodak](../assets/images/game-ready/vojnici/italian-bearer-hit-sprites.webp). Ravno lice bez izraza, šaka kao rukavica i gruba kontura odskaču od realističnih likova. Precrtati lice i anatomiju, proveriti komplet uniforme i poreklo pera na šlemu: takav ukras zahteva potvrdu odgovarajućeg roda, ne generičku pešadijsku oznaku.
- [ ] **Topovske posade:** [italijanska](../assets/images/game-ready/artiljerija/italijanska-posada-sprites.webp) i [partizanska](../assets/images/game-ready/artiljerija/partizanska-posada-sprites.webp), zajedno sa atlasima reakcija i smrti; zatim nemačke posade [FlaK 38](../assets/images/game-ready/artiljerija/flak38-crew-sprites.webp) i [PaK 38](../assets/images/game-ready/artiljerija/pak38-crew-sprites.webp). Velike prazne glave, kružne šake, teške čizme i crni obrubi daju izgled crtanog filma. Vratiti uverljiva odrasla lica, proporcije i radne hvatove; nemačke i italijanske uniforme dobiti iz potvrđenih referenci. Posadu minobacača ne precrtavati po automatizmu: njen osnovni crtež već ima uverljivije telo i opremu.
- [ ] **Stariji Nemci i komandir tenka:** [strelac iz Advance](../assets/images/game-ready/vojnici/advance-rifleman.webp), [komandir](../assets/images/game-ready/vojnici/advance-commander.webp) i [strelac sa MP40 i kapom M43](../assets/images/game-ready/vojnici/nemacki-strelac-sprites.webp). Sitna bezizražajna lica i grubi oblici opreme odstupaju od novijih odraslih likova; komandir posebno ima veliku praznu glavu i kvadratne šake. Precrtati anatomiju i izraz, komandira proveriti u sklopu kupole; sačuvati razlike među ljudima i istorijski komplet svakog od njih.

**Zatim ciljane dorade:**

- [ ] **Advance — ranac, mitraljezac i podoficir:** porodice `advance-backpack*`, `advance-gunner*` i `advance-officer*`. Bočni prikazi imaju ravnija, uprošćena lica i jače konture; prednji su već uverljiviji i služe za očuvanje identiteta. Uskladiti kvalitet oba pogleda i dopuniti potvrđene oznake kragne, grudi i čina. Naziv datoteke `officer` nije dokaz oficirskog čina: postojeći rukavni ševron prvo proveriti prema [mapi uniformi](UNIFORME.md).
- [ ] **Otpisani i Nemci u rovu:** porodice `otpisani-*`, `nemac-u-rovu*`, kao i [ležeći mitraljezac](../assets/images/game-ready/vojnici/mitraljezac-pixel-sprites.webp). Noviji likovi iz Otpisanih uglavnom već imaju ozbiljna odrasla lica; zadržati uspešnu anatomiju i materijale, a rešiti generičke uniforme i nedostajuće ili nečitke oznake. Starijem ležećem mitraljescu doraditi i uprošćeno lice i šake. Rod, komplet i oznake potvrditi za konkretan prikaz; šinjel ili naziv igre ne određuju automatski SS, Gestapo ili neku diviziju.
- [ ] **Drvarski padobranci — istorijski komplet:** [viseći padobranac](../assets/images/game-ready/vojnici/drvar-padobranac.webp), [doskok](../assets/images/game-ready/vojnici/drvar-padobranac-doskok.webp) i porodica `nemacki-vojnik-*` koja predstavlja drvarskog strelca. Lica su uverljivija, ali običan šlem sa obodom i generička poljska bluza ne predstavljaju pravilno padobranski komplet. Pre crtanja odrediti ulogu svakog prikaza prema [Drvarskim referencama](references/ww2-yu/nemacke-uniforme/images/drvar-paratroopers-1944.jpg) i [istraživanju](references/ww2-yu/nemacke-uniforme/istrazivanje.md); za potvrđenog pripadnika SS padobranskog bataljona 500 nacrtati odgovarajući padobranski šlem, skakačku odeću, opremu i oznake, bez mešanja sa proizvoljnim oznakama Luftwaffe. Sačuvati isti komplet kroz spuštanje, doskok, borbu i smrt.
- [ ] **Partizani koji takođe odskaču:** [punilac](../assets/images/game-ready/vojnici/partisan-loader-sprites.webp), `partisan-rear-sprites.webp`, [stariji bombaš](../assets/images/game-ready/vojnici/bombas-original-dorada.webp) sa povezanim reakcijama i `partisan-bearer*`. Doraditi prazna lica, cevaste udove, šake i debele obrube; kod zastavnika ublažiti karikaturu brkova i očiju. Ne menjati identitet niti kopirati drugo lice; noviji `bombas-2-sprites.webp` ne zahteva isto potpuno precrtavanje.

**Istorijske reference i način završetka:**

- [ ] Za svaki regularni komplet uz izvor zabeležiti vojsku, rod, period i potvrdu vidljivih oznaka; čin i jedinicu samo kada postoje dokazi. Za Nemce koristiti [mapu](UNIFORME.md), [izvore](references/ww2-yu/nemacke-uniforme/IZVORI.md) i stvarne fotografije/priručnike: proveriti kragnu, naramenice i položaj grudne oznake prema konkretnom kompletu. Za Italijane prvo dopuniti reference izvornim [Intelligence Bulletin, decembar 1942, str. 59–63](https://www.bulletpicker.com/pdf/Intelligence-Bulletin-Vol-1-No-04.pdf): sivozelena uniforma, oznake roda na pokrivalu glave, kragne i razlike posebnih rodova; zatim potvrditi konkretne mostrine, zvezdice i čin fotografijom ili muzejskim primerkom. Ne izmišljati broj puka, ne dodavati sve oznake svakom šlemu i ne premeštati ih na vidljivu stranu radi dekoracije.
- [ ] Prvo proveriti jednu obnovljenu pozu uz [izvorne likove](../assets/images/armies/) iste perspektive, na izvornoj veličini i u razmeri kataloga, pa preneti isti lik na sve povezane poglede i radnje. Završni pregled obuhvata i pogodak/smrt, istorijski pravilan položaj asimetričnih oznaka u oba smera, oslonac, visinu, hvat i vrh cevi. Igra i katalog koriste iste završne atlase; postojeće klipove, priključke i efekte sačuvati. Ako dorada traži novu logiku ili povezivanje sa igrom, konkretan preostali posao predati Claude-u kroz ovaj plan.

<a id="tz-01"></a>
### TZ-01 · Merenje težine nivoa botom

Odloženo. Bot igra nivo stotinama puta kroz logiku igre, bez pregledača, sa dve-tri taktike prosečnog igrača, i vraća kratak zbir pobeda, vremena i gubitaka; nivo koji ispadne pretežak ili prelak dobija nove vrednosti i novo merenje. Igra se pokreće kao u unit testovima, sa `Math.random` sa semenom; zajednički tok nivoa i jedan ulaz po sceni prave se tek tada, koliko botu treba. Prvi nivo je [Kraljevo](#ig-34); pokretanje traži odobrenje vlasnika.

- [ ] Napisati bota i taktike za Kraljevo, pa za ostale igre.
- [ ] Uvesti podešavanje tri nivoa težine za sve igre: jedan modul sa tri nivoa kao množiocima štete, preciznosti i reakcije neprijatelja i zdravlja igrača, srednji je današnja igra, sačuvan u [podešavanjima](../ui/settings.js); svaka igra ga primenjuje na svoja tri-četiri mesta ([pravilo](ARHITEKTURA.md#obrasci-pri-nadogradnji)), a izbor na ekranu traži odobren tekst. Bot meri svaki nivo posebno.

<a id="ig-39"></a>
### IG-39 · Spitfire u Trieste Operation

Avion u [Trieste Operation](../scenes/to-trieste/Main.js) je privremeno Potez 25 iz Franjo Kluz, koji ne pripada 1945; pravila igre su u [KONTEKST](KONTEKST.md#trieste-operation-za-trst).

- [ ] Claude: Spitfire zamenjuje Potez u bočnom prikazu, sa istim upravljanjem (`PlaneKeys`), i sliku izbora na početnom ekranu; puca iz 20 mm topova (`hits.cannon20`, probijaju oklop), sa neograničenom municijom. [Telo sa pilotom](../assets/images/game-ready/avioni/spitfire-partisan.webp) i [četiri kadra odvojene elise](../assets/images/game-ready/avioni/spitfire-partisan-propeler-sprites.webp) pripremljeni su i prikazani u katalogu. [Metapodaci](../assets/images/sources/partizani/spitfire-side/generation.json): telo 411×113 px sa vidljivom dužinom 403 px za 9,12 m, središte elise na telu `(383, 64)`, atlas 104×136 px, četiri ćelije 26×136 px sa središtem `(13, 68)` i ciklusom 120 ms. Zadržati oslonac i razmeru kroz zajednički prikaz; kataloška stavka trenutno prikazuje samo art, bez borbene logike.

- [ ] Claude: pri povezivanju Spitfirea upotrebiti i [oštećenu sliku](../assets/images/game-ready/avioni/spitfire-partisan-damaged.webp) i [atlas stanja](../assets/images/game-ready/avioni/spitfire-partisan-states.webp) iz [metapodataka](../assets/images/sources/partizani/avioni/spitfire-states/generation.json): tri reda 480×192 px (`idle`, trajno oštećenje, hladna olupina), ispravno telo na `(34, 40)`, linija tla 170. [Zasebna olupina](../assets/images/game-ready/avioni/spitfire-partisan-wreck.webp) koristi sidrište `(240, 170)`. Crteži su u istoj kataloškoj stavci; postojeća zajednička fizika i efekti vode pad, vatru i dim, bez ponavljanja logike po avionu.

<a id="ig-40"></a>
### IG-40 · Predaja započetog koda za smrt 2D aviona

Claude preuzima postojeće izmene iz zasebnog WIP komita na `main`, radi prenosa na drugu mašinu. Pre završnih provera uskladiti lokalne komite sa novijim udaljenim `main`. Codex je zaustavio kodiranje prema [podeli uloga](../AGENTS.md); ovo je predaja postojećih izmena, bez tvrdnje da je kod završen ili da su završne provere prošle. Odobreni art Fiata CR.42 i IMAM-a Ro.57 ostaje sačuvan. Ne počinjati posao iznova: prvo utvrditi šta je već završeno i dovršiti samo ono što nedostaje.

- [ ] Pregledati [zajedničku fiziku pada i udara](../core/gameplay/bodies/aircraft/wreck.js) i njenu primenu na lovce, bombardere, izviđača i Potez. Ugovor je u [arhitekturi](ARHITEKTURA.md#standardna-stanja-aktera): dodir obrisa s tlom, jedan događaj udara, nizak odskok i kratko klizanje zavisni od brzine, zatim smirivanje; hladni `wreck` miruje bez efekata.
- [ ] Pregledati [prikaz aviona iz atlasa](../core/actor/aircraft/PictureAircraftSprite.js), zadržavanje olupine posle udara, oslonac na tlu i Potezov prelaz `falling` → `dead`; završni vizuelni pregled ostalih aviona posle uopštavanja nije urađen.
- [ ] Proveriti pokrivenost svih 2D aviona, posebno starijeg [Airplane](../core/objects/Airplane.js) u Ustanku i pogleda odozgo; dopuniti povezivanje gde je potrebno, uz jednu zajedničku logiku i podatke za razlike.
- [ ] Pregledati i po potrebi dopuniti [zajedničke provere pada](../tests/unit/aircraftCrash.test.js), [italijanske avione](../tests/unit/italianAircraftArt.test.js), provere pojedinačnih tela i [Franju Kluza](../tests/unit/franjoKluz.test.js). Posebno proveriti izmenu testa položaja aerodroma, koji sada izoluje borbu da bi proveravao živ let; ne predstavljati ga kao proveru preživljavanja. Izvršiti odgovarajuće provere i uskladiti dokumentaciju pre zatvaranja stavke.

## Ideje za kasnije

- **Claude — Molotovljev koktel u Otpisanima:** vlasnik je obezbedio crtež i traži povezivanje sa igrom. [Zapaljena flaša](../assets/images/game-ready/predmeti/molotov/lit.webp) je u katalogu, pripremljena je i [nezapaljena](../assets/images/game-ready/predmeti/molotov/unlit.webp); [poreklo, mere i priprema](../assets/images/sources/predmeti/molotov/ocal/source.json). U [ThrownGrenade](../scenes/otpisani/ThrownGrenade.js) i [Main](../scenes/otpisani/Main.js) zameniti današnji svežanj bombi Molotovljevim koktelom. Pogodak pali tenk i oklopna vozila, koja izgore za nekoliko sekundi; koristiti postojeći zajednički plamen i logiku oštećenja, bez kopiranja koda po vozilu. Sačuvati putanju bacanja, potrošnju i dopunu zaliha, dogovoreno dejstvo na pešadiju i uslove završetka; proveriti jedan udar po bacanju, oba smera vozila, pauzu, reset i konačnu hladnu olupinu. Codex je pripremio slike i katalog; kodiranje preuzima Claude.
- **Claude — prskanje vode:** [nacrtani atlas](../assets/images/game-ready/effects/water-splash/splash.webp) je u katalogu; povezati ga umesto proceduralnog vodenog pogotka u [WaterEffects](../scenes/camac/WaterEffects.js), preko postojećeg zajedničkog prikaza efekata. [Metapodaci](../assets/images/sources/effects/water-splash/generation.json) daju sidrište i osam faza od ukupno 640 ms; poslednje četiri prazne ćelije služe samo pauzi kataloškog ponavljanja. Proveriti položaj na vodi, skaliranje, pauzu i uklanjanje posle kraja; trag čamca je zaseban efekat.
- **Čamac:** dodatni desanti na Brač, Mljet i Korčulu ([kontekst](KONTEKST.md#assault-on-šolta-čamac)), uz istorijsku proveru.
- **Battle for Jablanica:** kampanja kroz Prozor, Ramu i Jablanicu, možda i zasedu kod Drežnice, sa kolonom kamiona koja se probija putem uz reku; svaka etapa sa svojim događajem ([istorijske granice](ISTORIJA.md#neretva-februar-1943--polazište-za-battle-for-jablanica)).

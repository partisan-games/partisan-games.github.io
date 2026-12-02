# PLAN

Trajni spisak otvorenih poslova i ideja; završene stavke se uklanjaju, ovaj dokument ostaje.

**Status:** 📋 TODO · 🔄 In progress · ⛔ Blocked · ✅ Done.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| | **[TODO](#todo)** | | | |
| 1 | [AR-02](#ar-02) | Povezati prihvaćeni atlas Strelca (šajkača) sa igrama | Claude | 📋 TODO |
| 2 | [AR-04](#ar-04) | Vratiti realističan stil 2D likova, preteći izgled okupatora i istorijske uniforme | Codex | 📋 TODO |
| 3 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |
| 4 | [IG-41](#ig-41) | Razraditi scenu Partisan Railway (Oštrelj) kao 3D animaciju | Vlasnik, Claude | 🔄 In progress |
| 5 | [IG-42](#ig-42) | Razraditi scenu Bihać Republic | Vlasnik, Claude | 📋 TODO |
| 6 | [IG-43](#ig-43) | Razraditi scenu Spomenici | Vlasnik, Claude | 📋 TODO |
| 7 | [IG-44](#ig-44) | Razraditi scenu physics-vehicle | Vlasnik, Claude | 📋 TODO |


## Održavanje plana

Ovo je spisak otvorenih poslova, bez istorije. Urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [KONTEKST](KONTEKST.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

<a id="todo"></a>
## TODO

<a id="ar-02"></a>
### AR-02 · Preostalo povezivanje prihvaćenog arta

Claude: za prihvaćeni novi [atlas Strelca (šajkača)](../assets/images/game-ready/vojnici/strelac-sajkaca-full/generation.json) proveriti početak bočnog projektila prema cevi 237/61, u ćeliji 288×224 sa sidrištem 144/208 i 100 px/m; katalog koristi postojeće telo. Proveriti povezivanje novog arta sa igrama i ukloniti stare atlase tek kada se njihovi potrošači prebace. Art posao je zatvoren nalogom vlasnika.

<a id="ar-04"></a>
### AR-04 · Realistični likovi i istorijske uniforme

Vizuelni pregled povezanih 2D atlasa pokazuje neujednačen stil: deo likova ima glatka bezizražajna lica, zdepaste oblike, šake bez anatomije i predebele konture. Nemački i italijanski okupatori treba da deluju ozbiljno, zlokobno i preteće kroz odraslo lice, pogled i borbeni stav, uz meru iz [pravila arta](ART.md#stil). Uniforme moraju biti prepoznatljivi istorijski kompleti, sa odgovarajućim vidljivim oznakama. Ovo su nalazi pregleda reprezentativnih poza pešadije i posada, ne tvrdnja da su pregledani svi kadrovi ili ceo 3D art.

**Prvo precrtavanje:**

Nove crteže registrovati kao zasebne kandidate u katalogu; stare likove i atlase sačuvati (nalog vlasnika). [Pešadijski strelac (02)](../assets/images/game-ready/vojnici/italijanski-strelac-02/generation.json) ima zasebnu stavku sa oba pogleda i atlasima mirovanja, hoda, trčanja, čučnja, ustajanja, napada, pogotka i pada. Pre zatvaranja proveriti prikaz u katalogu i prelaze u pokretu, potvrditi istorijske detalje kragne i dovršiti predaju ispod; kandidat nije dodat u igre.

[Pešadijski strelac (03)](../assets/images/game-ready/vojnici/italijanski-strelac-03/generation.json) ima potpuno nov komplet oba pogleda: mirovanje, ciljanje/pucanj, pogodak i pad stojeći i klečeći, ustajanje i zajednički hod/trčanje. [Izvori uniforme](references/ww2-yu/italijanske-uniforme/README.md) razdvajaju opšti poljski komplet od izabranih oznaka Murge; nije potvrda te jedinice u svim igrama starog lika. [Registracija](../catalog/stories/italianRifleman03Art.js) i zasebna stavka u [uprising](../catalog/stories/uprising.js) koriste postojeće mogućnosti kataloga. Provereni su 88 kadrova, razmera, oslonci, providni razmaci, lossless izvoz i isti novi početak/kraj ustajanja; pregled u pokretu ostaje vlasniku, browser nije pokrenut. Trčanje je pripremljeno, ali izbor hoda/trčanja i simulacija Carcana zahtevaju istu Claude-ovu doradu opisanu ispod. Za kandidata 03 proveriti novu bočnu cev: stojeći 229/67, klečeći 219/104 (ćelija 288×224, sidrište 144/208, 100 px/m); postojeće telo ima jednu tačku projektila. Stare stavke i atlasi ostaju sačuvani. Vlasnik zadržava kandidata 03 u projektu uprkos zamerkama: previše sitnih detalja, nedostaje crna kontura i stil odstupa od projektnog arta; stilska dorada ostaje otvorena.

- [ ] **Claude — prikaz pripremljenih radnji novog strelca:** podaci su u [italianRifleman02Art](../catalog/stories/italianRifleman02Art.js), registracija u [uprising](../catalog/stories/uprising.js). [SideSoldierSprite](../core/actor/soldiers/SideSoldierSprite.js) bira `walk` kad postoji, pa `run` ostaje nedostupan; omogućiti izbor oba nacrtana kretanja postojećeg borbenog tela, uz povratak na prethodno kretanje posle napada/pogotka i bez menjanja starih priča. [SideSoldier](../core/gameplay/bodies/soldiers/SideSoldier.js) koristi jednu tačku projektila za stojeći i klečeći stav; proveriti početak projektila prema tačkama cevi u art podacima (bočno: stojeći 243/75, klečeći 237/96; ćelija 288×224, sidrište 144/208, 100 px/m). Frontalni kandidat već koristi postojeću opciju bez letećih metaka. Proveriti oba pogleda i smera, hod/trčanje, čučanj i ustajanje, pucanj, pogodak, pad, pauzu i reset prema dozvolama projekta; stari lik ostaje sačuvan.

  Carcano M91 ima kataloške podatke u [weaponStatistics](../core/gameplay/weaponStatistics.js), ali nema `rate` ni `practicalRate`; [firearmOf](../core/gameplay/Firearm.js) zato vraća `null`, pa se ne sme proslediti `sideGun` pri registraciji. Kandidat za prikaz koristi postojeće telo i simulaciju puške Kar98k, dok crtež i Info opisuju Carcano; Claude treba da dopuni potvrđen praktični tempo Carcana i tek zatim poveže njegovu simulaciju. Provera registracije mora obuhvatiti poziv `create`, jer sam uvoz art podataka ne otkriva ovu grešku.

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

Odloženo. Bot igra nivo stotinama puta kroz logiku igre, bez pregledača, sa dve-tri taktike prosečnog igrača, i vraća kratak zbir pobeda, vremena i gubitaka; nivo koji ispadne pretežak ili prelak dobija nove vrednosti i novo merenje. Igra se pokreće kao u unit testovima, sa `Math.random` sa semenom; zajednički tok nivoa i jedan ulaz po sceni prave se tek tada, koliko botu treba. Prvi nivo je [Kraljevo](KONTEKST.md#siege-of-kraljevo); pokretanje traži odobrenje vlasnika.

- [ ] Napisati bota i taktike za Kraljevo, pa za ostale igre.
- [ ] Uvesti podešavanje tri nivoa težine za sve igre: jedan modul sa tri nivoa kao množiocima štete, preciznosti i reakcije neprijatelja i zdravlja igrača, srednji je današnja igra, sačuvan u [podešavanjima](../ui/settings.js); svaka igra ga primenjuje na svoja tri-četiri mesta ([pravilo](ARHITEKTURA.md#obrasci-pri-nadogradnji)), a izbor na ekranu traži odobren tekst. Bot meri svaki nivo posebno.

<a id="ig-41"></a>
### IG-41 · Scena Partisan Railway

Scena iz grupe Others na naslovnoj ([scena](../scenes/ostrelj/), [kontekst](KONTEKST.md#partisan-railway)) postaje 3D animacija u petlji, poput [naslovne](ARHITEKTURA.md#gradivni-blokovi), po scenografiji iz konteksta.

- [ ] Teren kao stvarni šumoviti planinski reljef oko Oštrelja (Klekovača, Grmeč): pruga vijuga dolinom među planinama pod šumom, umesto ravne čistine.

<a id="ig-42"></a>
### IG-42 · Scena Bihać Republic

Scena iz grupe Others na naslovnoj ([scena](../scenes/bihac/), [kontekst](KONTEKST.md#bihać-republic)); obim dorade dogovara vlasnik.

<a id="ig-43"></a>
### IG-43 · Scena Spomenici

Scena iz grupe Others na naslovnoj ([scena](../scenes/spomeniks/)); obim dorade dogovara vlasnik.

<a id="ig-44"></a>
### IG-44 · Scena physics-vehicle

Scena iz grupe Others na naslovnoj ([scena](../scenes/physics-vehicle/)); ime i obim dorade su otvoreni.

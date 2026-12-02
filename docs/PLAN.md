# PLAN

Trajni spisak otvorenih poslova i ideja; završene stavke se uklanjaju, ovaj dokument ostaje.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| | **[TODO](#todo)** | | | |
| 1 | [AR-02](#ar-02) | Povezati prihvaćeni atlas Strelca (šajkača) sa igrama | Claude | 📋 TODO |
| 2 | [AR-04](#ar-04) | Uskladiti preostale 2D likove i povezati prihvaćeni italijanski atlas | Codex, Claude | 📋 TODO |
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

Claude: za prihvaćeni novi [atlas Strelca (šajkača)](../assets/images/game-ready/vojnici/strelac-sajkaca-full/generation.json) proveriti početak bočnog projektila prema cevi 237/61, u ćeliji 288×224 sa sidrištem 144/208 i 100 px/m; katalog koristi postojeće telo. Proveriti povezivanje novog arta sa igrama i ukloniti stare atlase tek kada se njihovi potrošači prebace.

<a id="ar-04"></a>
### AR-04 · Preostali 2D art i povezivanje

**Claude — povezati prihvaćenog [pešadijskog strelca (04)](http://127.0.0.1:8080/pages/catalog.html#2d/vojnici/italijani/pesadijski-strelac-04/bocno):** koristiti [art podatke](../catalog/stories/italianRifleman04Art.js), [mere i poreklo](../assets/images/game-ready/vojnici/italijanski-strelac-04/generation.json) i postojeću [registraciju](../catalog/stories/uprising.js). Povezati atlas sa igrama, omogućiti izbor nacrtanog hoda i trčanja u [SideSoldierSprite](../core/actor/soldiers/SideSoldierSprite.js) i povratak na izabrano kretanje posle napada/pogotka. U [SideSoldier](../core/gameplay/bodies/soldiers/SideSoldier.js) uskladiti početak projektila sa stojećom i klečećom cevi prema art podacima; frontalni prikaz ostaje bez letećih metaka. Dopuniti potvrđen praktični tempo Carcana u [weaponStatistics](../core/gameplay/weaponStatistics.js), pa povezati simulaciju preko [firearmOf](../core/gameplay/Firearm.js). Proveriti i poziv `create`, oba pogleda i smera, oba kretanja, čučanj/ustajanje, pucanj, pogodak/pad, pauzu i reset, prema [dozvolama](DOCS.md); stare resurse u upotrebi uklanjati tek po prebacivanju potrošača.

**Codex — preostalo precrtavanje:** prirodna odrasla lica, proporcije i hvatovi, ozbiljan izgled okupatora i istorijski potvrđene uniforme, u [stilu projekta](ART.md#stil).

- Italijanski zastavnik: [osnovni atlas](../assets/images/game-ready/vojnici/italian-bearer.webp), [radnje](../assets/images/game-ready/vojnici/italian-bearer-actions.webp) i [pogodak](../assets/images/game-ready/vojnici/italian-bearer-hit-sprites.webp). Doraditi lice i šake; poreklo pera na šlemu potvrditi za konkretan rod.
- Topovske posade: [italijanska](../assets/images/game-ready/artiljerija/italijanska-posada-sprites.webp), [partizanska](../assets/images/game-ready/artiljerija/partizanska-posada-sprites.webp), [FlaK 38](../assets/images/game-ready/artiljerija/flak38-crew-sprites.webp) i [PaK 38](../assets/images/game-ready/artiljerija/pak38-crew-sprites.webp), sa reakcijama i smrću. Doraditi lica, proporcije i radne hvatove; uniforme potvrditi referencama. Posadu minobacača ne precrtavati po automatizmu.
- Stariji Nemci: [strelac iz Advance](../assets/images/game-ready/vojnici/advance-rifleman.webp), [komandir tenka](../assets/images/game-ready/vojnici/advance-commander.webp) i [strelac sa MP40 i kapom M43](../assets/images/game-ready/vojnici/nemacki-strelac-sprites.webp). Doraditi anatomiju, izraz i opremu; komandira proveriti u sklopu kupole.
- Advance — porodice `advance-backpack*`, `advance-gunner*`, `advance-officer*`: uskladiti kvalitet oba pogleda uz očuvan identitet; potvrditi oznake i stvarni čin prema [mapi uniformi](UNIFORME.md).
- Otpisani, porodice `otpisani-*` i `nemac-u-rovu*`: zadržati uspešnu anatomiju, ispraviti uniforme i oznake. [Ležećem mitraljescu](../assets/images/game-ready/vojnici/mitraljezac-pixel-sprites.webp) doraditi i lice i šake; rod i jedinicu potvrditi za konkretan prikaz.
- Drvarski padobranci: [spuštanje](../assets/images/game-ready/vojnici/drvar-padobranac.webp), [doskok](../assets/images/game-ready/vojnici/drvar-padobranac-doskok.webp) i porodica `nemacki-vojnik-*`. Pre crtanja potvrditi ulogu prema [fotografiji](references/ww2-yu/nemacke-uniforme/images/drvar-paratroopers-1944.jpg) i [istraživanju](references/ww2-yu/nemacke-uniforme/istrazivanje.md); nacrtati odgovarajući šlem, skakačku odeću, opremu i oznake kroz sve radnje, bez mešanja SS i Luftwaffe kompleta.
- Partizani: [punilac](../assets/images/game-ready/vojnici/partisan-loader-sprites.webp), `partisan-rear-sprites.webp`, [stariji bombaš](../assets/images/game-ready/vojnici/bombas-original-dorada.webp) sa reakcijama i `partisan-bearer*`. Doraditi lice, udove i šake uz očuvan identitet; ublažiti karikaturu zastavnika. Noviji `bombas-2-sprites.webp` ne zahteva isto potpuno precrtavanje.

Za uniforme koristiti [nemačke izvore](references/ww2-yu/nemacke-uniforme/IZVORI.md), [italijanske izvore](references/ww2-yu/italijanske-uniforme/README.md) i potvrdu konkretnog kompleta, oznaka, perioda i roda; čin i jedinicu navoditi samo uz dokaz. Nove kandidate prvo uporediti sa [izvornim likovima](../assets/images/armies/) u prirodnoj i kataloškoj veličini, zatim obuhvatiti sve poglede i radnje, uključujući pogodak/smrt. Proveriti oslonac, razmeru, hvat, cev i asimetrične oznake u oba smera prema [pravilima arta](ART.md). Sačuvati postojeće likove osim po nalogu vlasnika; novu logiku i povezivanje predati Claude-u ovde.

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

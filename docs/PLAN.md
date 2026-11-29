# PLAN

Trajni spisak otvorenih poslova i ideja; završene stavke se uklanjaju, ovaj dokument ostaje.

**Status:** 📋 TODO · 🔄 In progress · ⛔ Blocked · ✅ Done.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| | **[Igre i ideje](#igre)** | | | |
| 1 | [KT-01](#kt-01) | 2D vojnici zajednički za sve igre istog pogleda | Claude | 📋 TODO |
| 2 | [OR-01](#or-01) | Istorijsko naoružanje pešadije u katalogu i igri | Claude | 🔄 In progress |
| 3 | [IG-34](#ig-34) | Napraviti vernu scenu i igru opsade Kraljeva po dogovorenom scenariju | Vlasnik, Claude, Codex | 🔄 In progress |
| 4 | [IG-35](#ig-35) | Otkriti igre na telefonu i Tenkići za dvojicu na jednom telefonu | Claude, vlasnik | 📋 TODO |
| 5 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |


## Održavanje plana

Ovo je spisak otvorenih poslova, bez istorije. Urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [KONTEKST](KONTEKST.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

<a id="igre"></a>
## Igre i ideje

<a id="ig-34"></a>
### IG-34 · Scenario opsade Kraljeva

Okvir, logika i izvori su u [KONTEKST](KONTEKST.md#demolish-barricades), a izgled grada u [istraživanju](ISTORIJA.md#kraljevo-oktobar-1941--polazište-za-izgled-opsade-kraljeva).

- [ ] Codex: doraditi [sud na trgu](../scenes/3d-tank/kraljevo.js), naspram ulaza ulice: ukloniti italijanski natpis pozorišta i uskladiti zgradu sa međuratnom Srbijom (vlasnik, 2026-11-28).
- [ ] Težinu proboja sa 16 branilaca izmeriti [botom](#tz-01), kad bot dođe na red.

<a id="kt-01"></a>
### KT-01 · 2D vojnici zajednički za sve igre istog pogleda

Svaki 2D vojnik iz grupe pogleda u katalogu mora moći u svaku igru tog pogleda ([pravilo](KATALOG.md#2d-katalog-kao-bazen-predmeta)). Spreda je telo već zajedničko, [FrontSoldier](../core/gameplay/bodies/soldiers/FrontSoldier.js), a 2D prikaz takođe, [FrontSoldierSprite](../core/actor/soldiers/FrontSoldierSprite.js); Drvarov 3D prikaz `CoverSoldierSprite` bira klip istom funkcijom [frontAnimation](../core/actor/soldiers/frontAnimation.js). Bočno je telo takođe zajedničko, [SideSoldier](../core/gameplay/bodies/soldiers/SideSoldier.js), a 2D prikaz takođe, [SideSoldierSprite](../core/actor/soldiers/SideSoldierSprite.js), i za vojnike iz animacije The Germans Advance, koja ih i dalje crta po svom scenariju.

- [ ] Oba pogleda (vlasnik, 2026-11-29): jedno telo sa istim stanjima i [standardnim imenima klipova](ARHITEKTURA.md#standardna-stanja-aktera); hod (`walk`) i trčanje (`run`) dele se između pogleda. Pogled bira postojeći borbeni atlas.

<a id="or-01"></a>
### OR-01 · Istorijsko naoružanje pešadije

Po uzoru na vozila ([modelStatistics](../core/gameplay/modelStatistics.js), [STATISTIKE](STATISTIKE.md)), svaki pešak nosi stvarno oružje sa istorijskim podacima, katalog ih prikazuje ispod zdravlja, a igra iz njih računa svoje brojeve (vlasnik, 2026-11-29). Prioritetni izvor naziva, kalibra i okvira je [Oružje NOB](references/ww2-yu/oruzje-nob/README.md); on nema brzinu paljbe ni domet. Tabela oružja je u [weaponStatistics](../core/gameplay/weaponStatistics.js), sa izvorima u [STATISTIKE](STATISTIKE.md#pešadijsko-naoružanje); novo oružje se dodaje tamo.

- Oružje pešaka (vlasnik, 2026-11-29): 2D atlas ga nosi kao `firearm` pored `uniform`, 3D opis i izgled takođe, a izbor oružja u katalogu kao `firearm` na izboru. Gde crtež ili model nije jasan ili ne odgovara jedinici, dodeljeno je približno oružje te vojske i igra ga tretira kao takvo (italijanski MP 40 i MG 42 kao MAB 38 i Breda 30; SS mitraljezac i četnik sa šubarom u nivoima iz 1941. nose pravi model MG-34, a u kasnijim MG-42); oružje odgovara jedinici i periodu iz uniforme, a partizani mogu nositi svako oružje dostupno u Jugoslaviji u Drugom svetskom ratu.
- [x] Imena pešaka po [pravilu kataloga](KATALOG.md#stavke-kataloga-i-varijante): rod i uloga iz oružja, a vidljiva osobina u zagradi kad se poklope; partizani i četnici bez roda nose samo ulogu.
- [x] Katalog: naoružanje sa kalibrom, okvir, brzina paljbe i domet u sekciji Info ispod trake zdravlja, istoj za vojnike i vozila ([blockStats](../catalog/blockStats.js), [infoSection](../catalog/infoSection.js)); zdravlje je podatak iz igre, pa stoji uz traku.
- [ ] Igra: razmak hitaca, okvir sa punjenjem, domet i brzina metka računaju se iz tabele umesto ručnih brojeva; postojeći model puške i puškomitraljeza ([Firearm](../core/gameplay/Firearm.js)) i puška bočnog vojnika postaju jedan model oružja. Razmeru za igru (domet i brzina metka u metrima scene) i težinu svake igre daje jedan faktor po igri, a ne izmišljen broj po vojniku.
- [ ] Promene koje igrač oseti u nivoima (brža ili sporija paljba, punjenje) proveriti igranjem pre komita.

<a id="ig-35"></a>
### IG-35 · Igre na telefonu

Na telefonu su sakrivene (`hide-on-mobile` u [index.html](../index.html)) Ustanak, Crveni krst, Aerodrom, Tenkići i Do Trsta; sve imaju komande na dodir, pa ih vlasnik otkriva kad na telefonu drže kadrove.

- [ ] Tenkići za dvojicu na jednom telefonu traže naizmenične poteze, jer je igra za dvojicu sada istovremena.

<a id="tz-01"></a>
## TZ-01 · Merenje težine nivoa botom

Odloženo (vlasnik, 2026-11-28). Bot igra nivo stotinama puta kroz logiku igre, bez pregledača, sa dve-tri taktike prosečnog igrača, i vraća kratak zbir pobeda, vremena i gubitaka; nivo koji ispadne pretežak ili prelak dobija nove vrednosti i novo merenje. Igra se pokreće kao u unit testovima, sa `Math.random` sa semenom; zajednički tok nivoa i jedan ulaz po sceni prave se tek tada, koliko botu treba. Prvi nivo je [Kraljevo](#ig-34); pokretanje traži odobrenje vlasnika.

- [ ] Napisati bota i taktike za Kraljevo, pa za ostale igre.
- [ ] Uvesti podešavanje tri nivoa težine za sve igre (vlasnik, 2026-11-28): jedan modul sa tri nivoa kao množiocima štete, preciznosti i reakcije neprijatelja i zdravlja igrača, srednji je današnja igra, sačuvan u [podešavanjima](../ui/settings.js); svaka igra ga primenjuje na svoja tri-četiri mesta ([pravilo](ARHITEKTURA.md#obrasci-pri-nadogradnji)), a izbor na ekranu traži odobren tekst. Bot meri svaki nivo posebno.

## Ideje za kasnije

- **Rekviziti:** olupina poljskog topa kao zaseban rekvizit bojišta; nov efekat vode, jer je raniji proceduralni odbačen.
- **Čamac:** dodatni desanti na Brač, Mljet i Korčulu ([kontekst](KONTEKST.md#čamac)), uz istorijsku proveru.
- **Battle for Jablanica:** kampanja kroz Prozor, Ramu i Jablanicu, možda i zasedu kod Drežnice, sa kolonom kamiona koja se probija putem uz reku; svaka etapa sa svojim događajem ([istorijske granice](ISTORIJA.md#neretva-februar-1943--napadi-na-italijanske-garnizone-igra-battle-for-jablanica)).

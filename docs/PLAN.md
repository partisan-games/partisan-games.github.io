# PLAN

Trajni spisak otvorenih poslova i ideja; završene stavke se uklanjaju, ovaj dokument ostaje.

**Status:** 📋 TODO · 🔄 In progress · ⛔ Blocked · ✅ Done.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| | **[Art](#art)** | | | |
| 1 | [AR-P20](#ar-p20) | Precrtavanje i dopuna stanja 2D vojnika po prioritetu | Codex | 🔄 In progress |
| | **[Igre i ideje](#igre)** | | | |
| 2 | [KT-01](#kt-01) | 2D vojnici zajednički za sve igre istog pogleda | Claude | 📋 TODO |
| 3 | [IG-34](#ig-34) | Napraviti vernu scenu i igru opsade Kraljeva po dogovorenom scenariju | Vlasnik, Claude, Codex | 🔄 In progress |
| 4 | [IG-35](#ig-35) | Otkriti igre na telefonu i Tenkići za dvojicu na jednom telefonu | Claude, vlasnik | 📋 TODO |
| 5 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |


## Održavanje plana

Ovo je spisak otvorenih poslova, bez istorije. Urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [KONTEKST](KONTEKST.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

<a id="vlasnik"></a>
## Art

<a id="ar-p20"></a>
### AR-P20 · Precrtavanje i dopuna stanja 2D vojnika

Redosled preostalih dorada, prvo sitni crteži kojima nedostaju osnovne radnje primerene ulozi. Mere su visine vidljive figure u izvornom crtežu.

| # | Vojnik / stavka kataloga | Frakcija | Razlog i sledeći zahvat | Status |
|---|---|---|---|---|
| 1 | [Četnik mitraljezac](http://localhost:8080/pages/catalog.html#vojnici/cetnik-mitraljezac) | Četnici | 144 px, bočno. Dodati zaseban pogodak i proveriti detalje na standardnoj meri. | 📋 TODO |
| 2 | [Četnik spreda](http://localhost:8080/pages/catalog.html#vojnici/cetnik-u-rovu) | Četnici | [Novi atlas](../assets/images/game-ready/vojnici/cetnik-strelac-spreda-sprites.webp): 24 kadra, šest standardnih klipova, figura 180 px; mere `chetnikTrenchArt` u `frontStandingArt.js`. Art spreman za zajednički prikaz i isti gornji isečak iza zaklona; prikaz prebacuje Claude. | ✅ Done |
| 3 | [Partizanska posada topa](http://localhost:8080/pages/catalog.html#vojnici/posada-topa) i [italijanska posada topa](http://localhost:8080/pages/catalog.html#vojnici/posada-topa-italijanska) | Partizani, Italijani | Detaljno mirovanje i manji crteži pada. Ujednačiti proporcije, kvalitet i tragove ranjavanja. | 📋 TODO |
| 4 | [Italijanski strelac](http://localhost:8080/pages/catalog.html#vojnici/italijanski-strelac) | Italijani | Mirovanje, napad, pogodak i pad postoje. Dodati hod za širu ponovnu upotrebu. | 📋 TODO |
| 5 | [Bombaš](http://localhost:8080/pages/catalog.html#vojnici/bombas) | Partizani | Oko 70 px, bočno. Radnje postoje. Proveriti čitljivost na kataloškom uvećanju pre odluke o precrtavanju. | 📋 TODO |
| 6 | [Nemački padobranac](http://localhost:8080/pages/catalog.html#vojnici/nemacki-padobranac) | Nemci | Figura pod padobranom ima 180 px. Proveriti prelaz pri pogotku i sletanju i povezivanje s borcem na zemlji. | 📋 TODO |
| 7 | Vojnici za oba pogleda ([KT-01](#kt-01)) | Nemci, četnici, Italijani, partizani | Ostalim vojnicima dopuniti mirovanje, pucanje, pogodak i pad za drugi borbeni pogled, po [odobrenom uzoru kompletnog lika](ART.md#pešadija-i-posade). Korak `move` i trčanje `run` deliti između pogleda; isti lik objediniti u jednu stavku direktno u frakciji. | 📋 TODO |

Svaki nalaz pre dorade proveriti u kodu i atlasu; pravila veličine i ponovne upotrebe su u [ART](ART.md#razmera).

<a id="igre"></a>
## Igre i ideje

<a id="ig-34"></a>
### IG-34 · Scenario opsade Kraljeva

Okvir, logika i izvori su u [KONTEKST](KONTEKST.md#demolish-barricades), a izgled grada u [istraživanju](ISTORIJA.md#kraljevo-oktobar-1941--polazište-za-izgled-opsade-kraljeva).

- [ ] Codex: doraditi [sud na trgu](../scenes/3d-tank/kraljevo.js), naspram ulaza ulice: ukloniti italijanski natpis pozorišta i uskladiti zgradu sa međuratnom Srbijom (vlasnik, 2026-11-28).
- [ ] Težinu proboja sa 16 branilaca izmeriti [botom](#tz-01), kad bot dođe na red.

<a id="kt-01"></a>
### KT-01 · 2D vojnici zajednički za sve igre istog pogleda

Svaki 2D vojnik iz grupe pogleda u katalogu mora moći u svaku igru tog pogleda ([pravilo](KATALOG.md#2d-katalog-kao-bazen-predmeta)). Spreda je telo već zajedničko, [FrontSoldier](../core/gameplay/bodies/soldiers/FrontSoldier.js), a prikazi su još posebni: Neretva `TrenchSoldierSprite`, Otpisani `FrontEnemySprite`, Drvar 3D `CoverSoldierSprite`. Bočno je telo takođe zajedničko, [SideSoldier](../core/gameplay/bodies/soldiers/SideSoldier.js), a prikazi su posebni: `SkirmisherSprite`, `RiflemanSprite`, `PartisanSprite`, `GrenadierSprite`, The Germans Advance i četnici svoj.

- [ ] Spreda: `TrenchSoldierSprite` već crta Nemca i četnika iz istog standardnog atlasa; spojiti ga sa `FrontEnemySprite` u jedan 2D prikaz, a 3D prikaz Drvara neka bira klip na isti način.
- [ ] Bočno: jedan 2D prikaz sa standardnim klipovima umesto posebnih prikaza Ustanka, Franje Kluza, Do Trsta i Krupnja; The Germans Advance i četnici prelaze na `SideSoldier`.
- [ ] Oba pogleda (vlasnik, 2026-11-29): jedno telo sa istim stanjima i [standardnim imenima klipova](ARHITEKTURA.md#standardna-stanja-aktera); hod (`walk`) i trčanje (`run`) dele se između pogleda. Pogled bira borbeni atlas; vojnik dobija drugi pogled kroz [AR-P20](#ar-p20) (stavka 7).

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

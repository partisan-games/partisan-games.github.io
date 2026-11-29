# PLAN

Trajni spisak otvorenih poslova i ideja; završene stavke se uklanjaju, ovaj dokument ostaje.

**Status:** 📋 TODO · 🔄 In progress · ⛔ Blocked.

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
| 2 | [Četnik spreda](http://localhost:8080/pages/catalog.html#vojnici/cetnik-u-rovu) | Četnici | 180 px. Proveriti kratak ciklus hoda i doslednost celog tela, zaklona i pada. | 📋 TODO |
| 3 | [Partizanski strelac iz Ustanka](http://localhost:8080/pages/catalog.html#vojnici/partizanski-strelac) | Partizani | Osnovni crtež je detaljan, pokreti koriste manje atlase. Ujednačiti izgled kroz sve radnje. | 📋 TODO |
| 4 | [Partizanska posada topa](http://localhost:8080/pages/catalog.html#vojnici/posada-topa) i [italijanska posada topa](http://localhost:8080/pages/catalog.html#vojnici/posada-topa-italijanska) | Partizani, Italijani | Detaljno mirovanje i manji crteži pada. Ujednačiti proporcije, kvalitet i tragove ranjavanja. | 📋 TODO |
| 5 | [Italijanski strelac](http://localhost:8080/pages/catalog.html#vojnici/italijanski-strelac) | Italijani | Mirovanje, napad, pogodak i pad postoje. Dodati hod za širu ponovnu upotrebu. | 📋 TODO |
| 6 | [Bombaš](http://localhost:8080/pages/catalog.html#vojnici/bombas) | Partizani | Oko 70 px, bočno. Radnje postoje. Proveriti čitljivost na kataloškom uvećanju pre odluke o precrtavanju. | 📋 TODO |
| 7 | [Nemački padobranac](http://localhost:8080/pages/catalog.html#vojnici/nemacki-padobranac) | Nemci | Figura pod padobranom ima 180 px. Proveriti prelaz pri pogotku i sletanju i povezivanje s borcem na zemlji. | 📋 TODO |
| 8 | Vojnici za oba pogleda ([KT-01](#kt-01)) | Nemci, četnici, Italijani, partizani | Najpre vlasnik ocenjuje [probu jurišnika spreda](http://localhost:8080/pages/catalog.html#vojnici/cetnik-jurisnik/spreda). Potom ostalim vojnicima nacrtati stanja drugog pogleda: mirovanje, pucanje, pogodak i pad, ka kameri ili iz profila; hod levo–desno može biti iz profila. | 📋 TODO |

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

Svaki 2D vojnik iz grupe pogleda u katalogu mora moći u svaku igru tog pogleda ([pravilo](KATALOG.md#2d-katalog-kao-bazen-predmeta)). Danas svaka igra ima svoje telo i prikaz: spreda Neretva `TrenchSoldier`, Otpisani `Occupier` sa `FrontEnemySprite`, a Drvar `CoverSoldier`; bočno Ustanak `Skirmisher`, Krupanj bombaš, Franjo Kluz `Rifleman`, Do Trsta `Partisan`, The Germans Advance svoj prikaz, a četnici svoj atlas.

- [ ] Spreda: jedno telo i jedan prikaz sa standardnim stanjima, koje Neretva, Otpisani i Drvar koriste za sve svoje vojnike, uz ista pravila igre.
- [ ] Bočno: isto za Ustanak, Krupanj, Franju Kluza, Do Trsta, The Germans Advance i četnike.
- [ ] Oba pogleda (vlasnik, 2026-11-29): jedno telo sa istim stanjima i istim imenima klipova (`idle`, `walk`, `attack`, `hit`, `dead`) umesto današnjih `move`/`walk`, `fire`/`attack` i `death`/`dead`; pogled bira samo atlas. Vojnik prelazi u drugi pogled kad dobije crteže iz [AR-P20](#ar-p20) (stavka 8).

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

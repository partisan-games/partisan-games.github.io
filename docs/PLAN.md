# PLAN

Trajni spisak otvorenih poslova i ideja; završene stavke se uklanjaju, ovaj dokument ostaje.

**Status:** 📋 TODO · 🔄 In progress · ⛔ Blocked · ✅ Done.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| | **[Igre i ideje](#igre)** | | | |
| 1 | [IG-34](#ig-34) | Napraviti vernu scenu i igru opsade Kraljeva po dogovorenom scenariju | Vlasnik, Claude, Codex | 🔄 In progress |
| 2 | [IG-35](#ig-35) | Prikazati igre na telefonu i prilagoditi ih | Claude, vlasnik | 📋 TODO |
| 3 | [AR-02](#ar-02) | Nacrtati standardna stanja koja nedostaju 2D akterima | Codex | 📋 TODO |
| 4 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |
| 5 | [TZ-02](#tz-02) | Uskladiti zdravlje i štetu pešadije, vozila, tenkova i aviona | Claude, Codex, vlasnik | 📋 TODO |


## Održavanje plana

Ovo je spisak otvorenih poslova, bez istorije. Urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [KONTEKST](KONTEKST.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

<a id="igre"></a>
## Igre i ideje

<a id="ig-34"></a>
### IG-34 · Scenario opsade Kraljeva

Okvir, logika i izvori su u [KONTEKST](KONTEKST.md#demolish-barricades), a izgled grada u [istraživanju](ISTORIJA.md#kraljevo-oktobar-1941--polazište-za-izgled-opsade-kraljeva).

- [ ] Codex: doraditi [sud na trgu](../scenes/3d-tank/kraljevo.js), naspram ulaza ulice: ukloniti italijanski natpis pozorišta i uskladiti zgradu sa međuratnom Srbijom (vlasnik, 2026-11-28).

<a id="ar-02"></a>
### AR-02 · Standardna stanja 2D aktera

Pregled 2D kataloga (2026-11-29) prema [standardnim stanjima](ARHITEKTURA.md#standardna-stanja-aktera): ovim akterima nedostaju nacrtani klipovi. Crteži idu po [pravilima arta](ART.md), bez improvizovanih oblika.

- [ ] Italijanski strelac iz Ustanka: dodati stojeći `idle` i `attack` uz postojeće klečeće poze, u oba njegova pogleda.
- [ ] Fiat CR.42 i IMAM Ro.57: oštećeno stanje i olupina.

<a id="ig-35"></a>
### IG-35 · Igre na telefonu

Na telefonu su sakrivene (`hide-on-mobile` u [index.html](../index.html)) Ustanak, Crveni krst, Aerodrom, Tenkići i Do Trsta; sve imaju komande na dodir, pa ih vlasnik otkriva kad na telefonu drže kadrove.

- [ ] Tenkići za dvojicu na jednom telefonu traže naizmenične poteze, jer je igra za dvojicu sada istovremena.

<a id="tz-01"></a>
## TZ-01 · Merenje težine nivoa botom

Odloženo (vlasnik, 2026-11-28). Bot igra nivo stotinama puta kroz logiku igre, bez pregledača, sa dve-tri taktike prosečnog igrača, i vraća kratak zbir pobeda, vremena i gubitaka; nivo koji ispadne pretežak ili prelak dobija nove vrednosti i novo merenje. Igra se pokreće kao u unit testovima, sa `Math.random` sa semenom; zajednički tok nivoa i jedan ulaz po sceni prave se tek tada, koliko botu treba. Prvi nivo je [Kraljevo](#ig-34); pokretanje traži odobrenje vlasnika.

- [ ] Napisati bota i taktike za Kraljevo, pa za ostale igre.
- [ ] Uvesti podešavanje tri nivoa težine za sve igre (vlasnik, 2026-11-28): jedan modul sa tri nivoa kao množiocima štete, preciznosti i reakcije neprijatelja i zdravlja igrača, srednji je današnja igra, sačuvan u [podešavanjima](../ui/settings.js); svaka igra ga primenjuje na svoja tri-četiri mesta ([pravilo](ARHITEKTURA.md#obrasci-pri-nadogradnji)), a izbor na ekranu traži odobren tekst. Bot meri svaki nivo posebno.

<a id="tz-02"></a>
### TZ-02 · Zajednička skala zdravlja i štete

**Cilj i odluka vlasnika (2026-11-29):** približno realni odnosi izdržljivosti vojnika, neoklopljenih vozila, tenkova i aviona u 2D i 3D igrama. Dozvoljeno je promeniti težinu igre; ne čuvati stare odnose zdravlja i štete ako daju nelogičan rezultat. Katalog i igre moraju koristiti iste osnovne vrednosti aktera. Ovo je plan rada; vrednosti još nisu izmenjene.

**Polazište:** provereno na radnoj verziji uz `d967b939`: [Bf 109](../core/gameplay/bodies/aircraft/Fighter.js) ima 40 zdravlja, [bočni strelac](../core/gameplay/bodies/soldiers/SideSoldier.js) 10, a [zajednički Health](../core/gameplay/Health.js) podrazumeva 100. Zdravlje nije jedino merilo: [vojnik spreda](../core/gameplay/bodies/soldiers/FrontSoldier.js) nanosi štetu po sekundi, dok drugi projektili nanose štetu po pogotku. Dugme `hit` u [katalogu](../catalog/main.js) skida 10% zdravlja radi pregleda arta i nije simulacija metka.

Raditi redom:

- [ ] **Popis i istraživanje.** Popisati stvarne izvore zdravlja, štete i otpornosti, varijacije modela i zamene vrednosti u scenama. Obuhvatiti metke, granate, bombe, eksplozije, vatru, sudare, lečenje i popravku. U [STATISTIKE](STATISTIKE.md) zapisati sažet pregled i proverene izvore o dejstvu glavnih vrsta oružja na ove ciljeve; istorijske podatke odvojiti od predloženih brojeva igre. Prvo obuhvatiti Bf 109 i uporedive vojnike iz kataloga.
- [ ] **Odrediti zajedničke odnose.** Predložiti konkretnu tabelu osnovnog zdravlja i štete oružja, uz očekivani broj direktnih pogodaka za reprezentativne parove oružje–cilj, pa je pregledati sa vlasnikom. Predlog polazišta je običan vojnik sa 100 zdravlja; to još nije usvojena vrednost. Razdvojiti štetu puščanog metka, teškog mitraljeza, topovske granate i eksplozije. Oklop treba da zaustavlja nedelotvorno oružje: ne rešavati tenk samo ogromnim zdravljem koje puška ipak može iscrpeti. Avion ne rangirati automatski iznad tenka ili kamiona; uzeti u obzir konstrukciju, oklop i ranjivost. Razlike u veličini cilja i verovatnoći pogotka ne pretvarati ponovo u zdravlje. Početi jednostavnim pravilima, bez simulacije svakog organa ili dela mašine.
- [ ] **Probno povezivanje.** Uvesti zajedničke osnovne vrednosti i onoliko pravila otpornosti koliko tabela zahteva; ne mešati ih sa istorijskim statistikama. Povezati jednog vojnika, Bf 109, kamion i tenk kroz njihove stvarne puteve primanja štete, u igri i katalogu. Proveriti cele odnose, ne samo veće brojeve na prikazu: pešadijsko oružje protiv pešaka i vozila, avionski mitraljez protiv aviona i protivoklopno oružje protiv tenka. Ne seliti sve aktere pre nego što ovaj presek radi.
- [ ] **Primena na ostale aktere.** Preneti usvojena pravila na 2D i 3D modele i njihove varijacije; ukloniti duplirane i preostale stare skale iz scena. Uskladiti štetu po sekundi i po metku, pragove oštećenja, dim i vatru, lečenje, popravku i reset. Isti model koristi istu osnovu u svim igrama; svesne olakšice za igrača ili nivo težine moraju biti izričite, odvojene od osnove i dokumentovane. Katalog prikazuje stvarno osnovno zdravlje, a pregledni `hit` ostaje jasno odvojen od probe konkretnog oružja.
- [ ] **Provera i doterivanje težine.** Testirati broj pogodaka i vreme do uništenja, zaštitu od nedelotvornog oružja, eksplozije i sudare, pragove arta, oporavak i reset, uključujući štetu po sekundi na različitim brzinama simulacije. Pokrenuti `npm test`, lint i `npm run check`; u katalogu i pogođenim nivoima proveriti izdržljivost i prelaze stanja. Vlasnik isprobava promenjenu težinu, a balans se potom podešava kroz eksplicitna pravila težine, raspored neprijatelja i resurse. [TZ-01](#tz-01) ostaje zaseban odložen posao; ova stavka ne odobrava njegovo pokretanje. Upisati konačna pravila u [ARHITEKTURA](ARHITEKTURA.md), [STATISTIKE](STATISTIKE.md) i [KATALOG](KATALOG.md), pa ukloniti završenu stavku iz plana.

**Gotovo kada:** broj zdravlja ima isto značenje u celom projektu, odnosi oružja i ciljeva odgovaraju usvojenoj tabeli, katalog i igra ne daju različite osnovne vrednosti istom modelu, a vlasnik je proverio novu težinu. Precizna balistika, proboj svakog dela oklopa i zasebni oštećivi delovi nisu deo ovog zadatka.

## Ideje za kasnije

- **Rekviziti:** olupina poljskog topa kao zaseban rekvizit bojišta; nov efekat vode, jer je raniji proceduralni odbačen.
- **Čamac:** dodatni desanti na Brač, Mljet i Korčulu ([kontekst](KONTEKST.md#čamac)), uz istorijsku proveru.
- **Battle for Jablanica:** kampanja kroz Prozor, Ramu i Jablanicu, možda i zasedu kod Drežnice, sa kolonom kamiona koja se probija putem uz reku; svaka etapa sa svojim događajem ([istorijske granice](ISTORIJA.md#neretva-februar-1943--napadi-na-italijanske-garnizone-igra-battle-for-jablanica)).

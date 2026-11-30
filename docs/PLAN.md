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

**Cilj (vlasnik, 2026-11-29):** približno realni odnosi izdržljivosti vojnika, vozila, tenkova i aviona, isti u 2D, 3D i katalogu; težina igre sme da se promeni.

**Stanje:** skala je usvojena i upisana u [durability](../core/gameplay/durability.js) i [STATISTIKE](STATISTIKE.md#zdravlje-i-šteta); izgled oštećenja zavisi od udela zdravlja. Kraljevo i Franjo Kluz su prebačeni i vlasnik je proverio njihovu težinu (2026-11-30).

- [ ] **Primena i provera.** Svi akteri i scene su prebačeni na čiste vrednosti iz tabele, i za igrača, bez olakšica; dosadašnja težina igara nije merilo (vlasnik, 2026-11-30). Zgrade su dobile svoju vrstu, 800, kao laki tenk, ne više (vlasnik, 2026-11-30). Pravila su upisana u [ARHITEKTURA](ARHITEKTURA.md#gradivni-blokovi), [STATISTIKE](STATISTIKE.md#zdravlje-i-šteta) i [KATALOG](KATALOG.md). Vlasnik je odlučio o svemu što je postalo preteško (2026-11-30). Ostaje: testirati pri komitu, vlasnik isprobava težinu, pa ukloniti stavku.

**Gotovo kada:** broj zdravlja ima isto značenje u celom projektu, odnosi oružja i ciljeva odgovaraju usvojenoj tabeli, katalog i igra ne daju različite osnovne vrednosti istom modelu, a vlasnik je proverio novu težinu. Precizna balistika, oklop sa probojem i zasebni oštećivi delovi nisu deo ovog zadatka.

## Ideje za kasnije

- **Molotovljev koktel u Otpisanima:** protiv tenka i oklopnih vozila, koje zapali da izgore za nekoliko sekundi, umesto današnjeg svežnja bombi; čeka sliku flaše i plamena na vozilu (vlasnik, 2026-11-30).
- **Rekviziti:** olupina poljskog topa kao zaseban rekvizit bojišta; nov efekat vode, jer je raniji proceduralni odbačen.
- **Čamac:** dodatni desanti na Brač, Mljet i Korčulu ([kontekst](KONTEKST.md#čamac)), uz istorijsku proveru.
- **Battle for Jablanica:** kampanja kroz Prozor, Ramu i Jablanicu, možda i zasedu kod Drežnice, sa kolonom kamiona koja se probija putem uz reku; svaka etapa sa svojim događajem ([istorijske granice](ISTORIJA.md#neretva-februar-1943--napadi-na-italijanske-garnizone-igra-battle-for-jablanica)).

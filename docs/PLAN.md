# PLAN

Trajni spisak otvorenih poslova i ideja; završene stavke se uklanjaju, ovaj dokument ostaje.

**Status:** 📋 TODO · 🔄 In progress · ⛔ Blocked · ✅ Done.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| | **[TODO](#todo)** | | | |
| 1 | [IG-34](#ig-34) | Napraviti vernu scenu i igru opsade Kraljeva po dogovorenom scenariju | Vlasnik, Claude, Codex | 🔄 In progress |
| 2 | [AR-02](#ar-02) | Nacrtati standardna stanja koja nedostaju 2D akterima | Codex | 📋 TODO |
| 3 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |


## Održavanje plana

Ovo je spisak otvorenih poslova, bez istorije. Urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [KONTEKST](KONTEKST.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

<a id="todo"></a>
## TODO

<a id="ig-34"></a>
### IG-34 · Scenario opsade Kraljeva

Okvir, logika i izvori su u [KONTEKST](KONTEKST.md#siege-of-kraljevo), a izgled grada u [istraživanju](ISTORIJA.md#kraljevo-oktobar-1941--polazište-za-siege-of-kraljevo).

<a id="ar-02"></a>
### AR-02 · Standardna stanja 2D aktera

Pregled 2D kataloga prema [standardnim stanjima](ARHITEKTURA.md#standardna-stanja-aktera): ovim akterima nedostaju nacrtani klipovi. Crteži idu po [pravilima arta](ART.md), bez improvizovanih oblika.

- [ ] Codex: nacrtati idle sa disanjem i sitnim pokretima, u istoj razmeri, osloncu i stilu kao hod i pucanj istog aktera, svima koji sada imaju samo jednu nepomičnu sličicu: [Pešadijski strelac, mitraljezac, strelac sa rancem i podoficir](../core/actor/advanceArt.js) (bočno), [Kerović i Kerović u uniformi](../core/actor/soldiers/kerovicArt.js) (bočno i spreda), [Strelac (šajkača)](../core/actor/soldiers/cetnikArt.js) (bočno i spreda), [Pešadijski strelac (rov)](../core/actor/soldiers/frontStandingArt.js) (spreda), [Lovački strelac (šinjel)](../core/actor/soldiers/frontEnemyArt.js) (spreda) i [Padobranski strelac (brkovi)](../core3d/actor/soldiers/CoverSoldierSprite.js).

<a id="tz-01"></a>
### TZ-01 · Merenje težine nivoa botom

Odloženo. Bot igra nivo stotinama puta kroz logiku igre, bez pregledača, sa dve-tri taktike prosečnog igrača, i vraća kratak zbir pobeda, vremena i gubitaka; nivo koji ispadne pretežak ili prelak dobija nove vrednosti i novo merenje. Igra se pokreće kao u unit testovima, sa `Math.random` sa semenom; zajednički tok nivoa i jedan ulaz po sceni prave se tek tada, koliko botu treba. Prvi nivo je [Kraljevo](#ig-34); pokretanje traži odobrenje vlasnika.

- [ ] Napisati bota i taktike za Kraljevo, pa za ostale igre.
- [ ] Uvesti podešavanje tri nivoa težine za sve igre: jedan modul sa tri nivoa kao množiocima štete, preciznosti i reakcije neprijatelja i zdravlja igrača, srednji je današnja igra, sačuvan u [podešavanjima](../ui/settings.js); svaka igra ga primenjuje na svoja tri-četiri mesta ([pravilo](ARHITEKTURA.md#obrasci-pri-nadogradnji)), a izbor na ekranu traži odobren tekst. Bot meri svaki nivo posebno.

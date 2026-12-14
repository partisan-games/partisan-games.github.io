# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [IGRE](IGRE.md) i README igre, [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

**Zajednički poslovi**

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| 1 | [AR-50](#ar-50) | Detalji točkova Dunkelgrau Sd.Kfz. 222 | Codex | 📋 TODO |
| 2 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |

**Razrađivanje igara**

| # | ID | Igra | Posao | Ko | Status |
|---|---|---|---|---|---|
| 1 | [IG-42](#ig-42) | Bihać Republic | Avantura: igrač traži zasedanje AVNOJ-a, usput sreće Tita, završava u rekonstruisanoj dvorani | Claude | 🔄 In progress |

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

<a id="todo"></a>
## Zajednički poslovi

<a id="ar-50"></a>
### AR-50 · Novi art

- [ ] Codex: na slici točkova (`Wheels1Mtl`) [Dunkelgrau Sd.Kfz. 222](../assets/models/vehicle/armored-car/sdkfz-222/german-dunkelgrau.glb) dodati sitne detalje na bok gume i felnu, na primer natpis na gumi, zavrtnje i ogrebotine na felni. Sada je bok gume ravna crna, a felna ravan sivi prsten, pa se u vožnji okretanje točka vidi samo po kapici glavčine i deluje kao da točak klizi. Vrtnja je u kodu tačna, a na originalu se vidi po blatu i rđi. Detalji ne smeju biti kružno simetrični, jer se okretanje onda ne vidi. Raspored slike i UV ostaju isti.

<a id="tz-01"></a>
### TZ-01 · Merenje težine nivoa botom

Odloženo. Bot igra nivo stotinama puta kroz logiku igre, bez pregledača, sa dve-tri taktike prosečnog igrača, i vraća kratak zbir pobeda, vremena i gubitaka; nivo koji ispadne pretežak ili prelak dobija nove vrednosti i novo merenje. Igra se pokreće kao u unit testovima, sa `Math.random` sa semenom; zajednički tok nivoa i jedan ulaz po sceni prave se tek tada, koliko botu treba. Prvi nivo je [Kraljevo](../scenes/kraljevo/README.md#siege-of-kraljevo); pokretanje traži odobrenje vlasnika.

- [ ] Napisati bota i taktike za Kraljevo, pa za ostale igre.
- [ ] Uvesti podešavanje tri nivoa težine za sve igre: jedan modul sa tri nivoa kao množiocima štete, preciznosti i reakcije neprijatelja i zdravlja igrača, srednji je današnja igra, sačuvan u [podešavanjima](../ui/settings.js); svaka igra ga primenjuje na svoja tri-četiri mesta ([pravilo](ARHITEKTURA.md#obrasci-pri-nadogradnji)), a izbor na ekranu traži odobren tekst. Bot meri svaki nivo posebno.

## Igre

<a id="ig-42"></a>
### IG-42 · Scena Bihać Republic

Scena iz grupe Others na naslovnoj ([scena](../scenes/bihac/), [kontekst](../scenes/bihac/README.md#bihać-republic)); vlasnik je odobrio obim ispod.

Zadatak: avantura u kojoj igrač po oslobođenom Bihaću traži gde se održava zasedanje AVNOJ-a; igra se završava kada uđe u dvoranu u kojoj je sednica, istorijski rekonstruisanu.

Lanac likova, Tito i dvorana su u igri ([pravila](../scenes/bihac/README.md#pravila)).

- [ ] Claude postavlja [tri portreta i tri zastave](../assets/images/game-ready/bihac-avnoj-hall/) na zidove u [hall.js](../scenes/bihac/hall.js), prema [opisu dvorane](../scenes/bihac/README.md#bihać-novembar-1942). Zadržati odnos stranica pojedinačnih slika i proveriti čitljivost iz ulaza u dvoranu.

## Ideje za kasnije

Ne rade se sada (vlasnik).

- Nivoi sa diverzijama: miniranje pruge i dizanje voza u vazduh.

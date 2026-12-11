# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [IGRE](IGRE.md) i README igre, [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

**Zajednički poslovi**

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| 1 | [AR-50](#ar-50) | Novi art: slike igrača u prvom licu sa automatom i puškomitraljezom, nova tekstura Sd.Kfz. 222 | Codex | 📋 TODO |
| 2 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |

**Razrađivanje igara**

| # | ID | Igra | Posao | Ko | Status |
|---|---|---|---|---|---|
| 1 | [IG-42](#ig-42) | Bihać Republic | Avantura: igrač traži zasedanje AVNOJ-a, usput sreće Tita, završava u rekonstruisanoj dvorani | Claude | 🔄 In progress |
| 2 | [IG-44](#ig-44) | Vožnja za Split | Put na tlu i prohodan teren, kraška priroda, neprijatelji i pucanje | Claude | 📋 TODO |

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

<a id="todo"></a>
## Zajednički poslovi

<a id="ar-50"></a>
### AR-50 · Novi art

- [ ] Codex: slike igrača u prvom licu sa automatom (MP 40) i sa puškomitraljezom, po uzoru na sadašnju sliku sa puškom [savo.png](../assets/images/ui/savo.png), prvo za [Rajlovac](../scenes/rajlovac/Main.js); savo.png je crtao alat za slike koji Claude Code nema.
- [ ] Codex: nova Dunkelgrau tekstura za [Sd.Kfz. 222](../assets/models/vehicle/armored-car/sdkfz-222/README.md), po uzoru na [Panhard 178](../assets/models/vehicle/armored-car/panhard-178/README.md): slike trupa (`Body1Mtl`) i točkova (`Wheels1Mtl`, gazište levo i bokovi guma na krugu felne su gumeni) po rasporedu slika u [model.glb](../assets/models/vehicle/armored-car/sdkfz-222/model.glb), bez oznaka, jer su one dodaci. Pixel art i očišćena siva varijanta su odbačeni, pa je podrazumevan original; Claude novu ugrađuje kao izbor izgleda.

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

- [ ] Claude: tekstovi Bihaća u [texts.js](../scenes/texts.js) (izveštaj, uvod, replike, natpisi, parola u dvorani, pobeda) ostaju privremeno (vlasnik), do konačnih.
- [ ] Codex: za zidove dvorane veliki portreti Staljina, Čerčila i Ruzvelta i zastave SSSR-a, Velike Britanije i SAD iz 1942, kako ih beleži Dedijer ([istorija](../scenes/bihac/README.md#bihać-novembar-1942)); Claude ih zatim kači u [hall.js](../scenes/bihac/hall.js).

<a id="ig-44"></a>
### IG-44 · Vožnja za Split

Igra među ratnim igrama na naslovnoj ([scena](../scenes/dalmatia/)), posle Rajlovca: partizan bira oteta oklopna kola (Sd.Kfz. 222, 231, 233 ili Panhard 178) i vozi preko krasa da upozori drugove u Splitu pre isteka vremena ([README](../scenes/dalmatia/README.md)).

- [ ] Prva vožnja sa topovima u pregledaču, kad je vlasnik odobri: scena se ne pokreće u unit testovima.

## Ideje za kasnije

Ne rade se sada (vlasnik).

- Nivoi sa diverzijama: miniranje pruge i dizanje voza u vazduh.

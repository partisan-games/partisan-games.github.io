# PLAN

Trajni spisak otvorenih poslova i ideja; završene stavke se uklanjaju, ovaj dokument ostaje.

**Status:** 📋 TODO · 🔄 In progress · ⛔ Blocked · ✅ Done.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| | **[TODO](#todo)** | | | |
| 1 | [IG-34](#ig-34) | Napraviti vernu scenu i igru opsade Kraljeva po dogovorenom scenariju | Vlasnik, Claude, Codex | 🔄 In progress |
| 2 | [AR-02](#ar-02) | Nacrtati standardna stanja koja nedostaju 2D akterima | Codex | 📋 TODO |
| 3 | [AR-03](#ar-03) | Spojiti low-poly partizana i četnika u jedan 3D model | Codex | 📋 TODO |
| 4 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |
| 5 | [IG-39](#ig-39) | Drugi igrač u Trieste Operation | Claude | 🔄 In progress |


## Održavanje plana

Ovo je spisak otvorenih poslova, bez istorije. Urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [KONTEKST](KONTEKST.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

<a id="todo"></a>
## TODO

<a id="ig-34"></a>
### IG-34 · Scenario opsade Kraljeva

Okvir, logika i izvori su u [KONTEKST](KONTEKST.md#siege-of-kraljevo), a izgled grada u [istraživanju](ISTORIJA.md#kraljevo-oktobar-1941--polazište-za-siege-of-kraljevo).

- [ ] Codex: doraditi [sud na trgu](../scenes/3d-tank/kraljevo.js), naspram ulaza ulice: ukloniti italijanski natpis pozorišta i uskladiti zgradu sa međuratnom Srbijom.

<a id="ar-02"></a>
### AR-02 · Standardna stanja 2D aktera

Pregled 2D kataloga prema [standardnim stanjima](ARHITEKTURA.md#standardna-stanja-aktera): ovim akterima nedostaju nacrtani klipovi. Crteži idu po [pravilima arta](ART.md), bez improvizovanih oblika.

- [ ] Minobacač iz Ustanka: oštećeni delovi i zaseban prikaz razorenog minobacača sa razbacanim krhotinama nacrtani i povezani u igri i katalogu; preostaje vlasnikov vizuelni pregled ([oštećenje](../assets/images/sources/artiljerija/minobacac/damaged/generation.json), [uništenje](../assets/images/sources/artiljerija/minobacac/wreck/generation.json)).
- [ ] Fiat CR.42 i IMAM Ro.57: nacrtati oštećeno stanje i olupinu; do tada borbeno telo crta istu sliku, sa dimom i vatrom.
- [ ] Codex: italijanski strelac u klečanju je oko 25% krupniji od stojećeg (šlem 67 px naspram 50–55 px). U [atlasu klečanja](../assets/images/game-ready/vojnici/italijanski-strelac-sprites.webp) (`crouch`, `crouchAttack`, `crouchHit`, `crouchDead`) i u redu `standUp` [atlasa hoda](../assets/images/game-ready/vojnici/italijanski-strelac-hod.webp) svesti svaki kadar na razmeru stojećeg vojnika iz [stojećeg atlasa](../assets/images/game-ready/vojnici/italijanski-strelac-standing.webp), svaki kadar svojim izmerenim faktorom. Stopala ostaju na liniji tla, a ćelije, `anchor`, `bounds` i `muzzle` u [ustanakArt.js](../core/actor/ustanakArt.js) ostaju usklađeni. Poslednji kadar `standUp` mora se poklopiti sa `idle`, a prvi sa `crouch`, bez skoka. Ako se to ne postigne čisto, javiti, a ne improvizovati crtež.
- [ ] Pregledati sve aktere u katalogu i dodati efekat pucanja svima kojima nedostaje: kratak zaseban bljesak na stvarnom vrhu cevi, usklađen sa trenutkom pucnja, pogledom i smerom. Koristiti postojeće efekte igre i zajednički kod za igru i katalog, bez ponavljanja po akterima; razlike zadavati podacima. Bljesak nije deo crteža aktera.

<a id="ar-03"></a>
### AR-03 · Jedan model za Savu i četnika

[Sava](../assets/models/character/soldier/partisan-lowpoly/model.fbx) i [četnik](../assets/models/character/soldier/cetnik/model.fbx) imaju isto telo i kostur; četnik ima još šubaru sa kokardom i druge materijale.

- [ ] Codex: u Blenderu napraviti jedan model sa oba pokrivala kao zasebnim delovima i materijalima oba lika, bez promene tela, kostura i UV-a, kako bi postojeće teksture i pokreti ostali ispravni.
- [ ] Claude: oba lika učitavaju taj model, izgled uključuje svoje pokrivalo, a četnikove teksture prelaze u folder `partisan-lowpoly/` umesto foldera `cetnik/`.

<a id="tz-01"></a>
### TZ-01 · Merenje težine nivoa botom

Odloženo. Bot igra nivo stotinama puta kroz logiku igre, bez pregledača, sa dve-tri taktike prosečnog igrača, i vraća kratak zbir pobeda, vremena i gubitaka; nivo koji ispadne pretežak ili prelak dobija nove vrednosti i novo merenje. Igra se pokreće kao u unit testovima, sa `Math.random` sa semenom; zajednički tok nivoa i jedan ulaz po sceni prave se tek tada, koliko botu treba. Prvi nivo je [Kraljevo](#ig-34); pokretanje traži odobrenje vlasnika.

- [ ] Napisati bota i taktike za Kraljevo, pa za ostale igre.
- [ ] Uvesti podešavanje tri nivoa težine za sve igre: jedan modul sa tri nivoa kao množiocima štete, preciznosti i reakcije neprijatelja i zdravlja igrača, srednji je današnja igra, sačuvan u [podešavanjima](../ui/settings.js); svaka igra ga primenjuje na svoja tri-četiri mesta ([pravilo](ARHITEKTURA.md#obrasci-pri-nadogradnji)), a izbor na ekranu traži odobren tekst. Bot meri svaki nivo posebno.

<a id="ig-39"></a>
### IG-39 · Drugi igrač u Trieste Operation

Drugi igrač deli tastaturu po rasporedu iz Partisan Squadron ([levi i desni igrač](../core/io/keys.js)), samo uz tastaturu. Igraju zajedno, protiv računara; kartica dobija oznaku 2P u [games.js](../games.js).

**Trieste Operation** ([scena](../scenes/to-trieste/Main.js)). Prvi igrač vozi tenk kao sada, a drugi leti partizanskim lovcem iznad kolone: obara nemačke avione koji je napadaju i gađa vozila i pešadiju ispred nje. Cilj je da bar jedan igrač doprati pešadiju do Trsta: igra je dobijena kad tenk ili avion stigne do Trsta, a izgubljena kad padnu oba. Pešadija stiže kao pojačanje u razmacima dok je bar jedan igrač živ. Rezultat je zajednički.

- [ ] Vlasnik odobrava tekst početnog ekrana: izbor „1 player” / „2 players” i izbor aviona drugog igrača.
- [ ] Avion drugog igrača u bočnom prikazu, sa upravljanjem iz Franjo Kluz (`PlaneKeys`), unutar kadra koji prati tenk; tasteri desnog igrača iz [rasporeda](../core/io/keys.js).
- [ ] Pobeda i poraz po pravilima iznad: igra traje dok je bar jedan igrač živ, a stiže do Trsta i sa samim avionom.
- [ ] Pešadija pratnje dobija pojačanje u razmacima dok je bar jedan igrač živ.
- [ ] Težina: napadi iz vazduha češći u igri za dvojicu, jednim množiocem u sceni.
- [ ] HUD za oba igrača, kartica dobija `players: 2` i pločicu 2P, a pravila idu u [KONTEKST](KONTEKST.md#trieste-operation-za-trst).
- [ ] Unit test: avion se upravlja nezavisno od tenka, igra se nastavlja kad padne jedan, a pešadija stiže dok je neko živ.

## Ideje za kasnije

- **Molotovljev koktel u Otpisanima:** protiv tenka i oklopnih vozila, koje zapali da izgore za nekoliko sekundi, umesto današnjeg svežnja bombi; čeka sliku flaše i plamena na vozilu.
- **Rekviziti:** olupina poljskog topa kao zaseban rekvizit bojišta; nov efekat vode, jer je raniji proceduralni odbačen.
- **Čamac:** dodatni desanti na Brač, Mljet i Korčulu ([kontekst](KONTEKST.md#assault-on-šolta-čamac)), uz istorijsku proveru.
- **Battle for Jablanica:** kampanja kroz Prozor, Ramu i Jablanicu, možda i zasedu kod Drežnice, sa kolonom kamiona koja se probija putem uz reku; svaka etapa sa svojim događajem ([istorijske granice](ISTORIJA.md#neretva-februar-1943--polazište-za-battle-for-jablanica)).

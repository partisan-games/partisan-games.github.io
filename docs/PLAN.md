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
| 6 | [IG-40](#ig-40) | Pregledati i po potrebi dovršiti započetu standardnu smrt 2D aviona | Claude | 📋 TODO |


## Održavanje plana

Ovo je spisak otvorenih poslova, bez istorije. Urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [KONTEKST](KONTEKST.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

<a id="todo"></a>
## TODO

<a id="ig-34"></a>
### IG-34 · Scenario opsade Kraljeva

Okvir, logika i izvori su u [KONTEKST](KONTEKST.md#siege-of-kraljevo), a izgled grada u [istraživanju](ISTORIJA.md#kraljevo-oktobar-1941--polazište-za-siege-of-kraljevo).

- [ ] Claude: povezati [pripremljeni model suda](../assets/models/building/town/kraljevo-court/README.md) u [sceni Kraljeva](../scenes/3d-tank/kraljevo.js) umesto privremenog `courtKind = 'building'`. Art je u katalogu: uklonjeni su italijanska tabla i njeno ispupčenje, sačuvani prozori, luk, vrata, UV i razmera od 10 m visine. Registrovati novu vrstu zgrade u [TownHouse](../core3d/actor/buildings/TownHouse.js), sačuvati položaj i ugao na trgu i proveriti oslonac, sudare i izgled iz prilazne ulice; originalni model `building` ostaje za druge potrošače. Ovo je tipska adaptacija, ne dokumentovana rekonstrukcija stvarnog suda 1941.

<a id="ar-02"></a>
### AR-02 · Standardna stanja 2D aktera

Pregled 2D kataloga prema [standardnim stanjima](ARHITEKTURA.md#standardna-stanja-aktera): ovim akterima nedostaju nacrtani klipovi. Crteži idu po [pravilima arta](ART.md), bez improvizovanih oblika.

- [ ] Claude: u postojeću pripremu [klečanja](../assets/images/sources/talijani/ustanak-strelac/prepare.py) i [hoda](../assets/images/sources/talijani/ustanak-strelac/walk/prepare.py) uključiti završno ujednačavanje razmere iz [metapodataka](../assets/images/sources/talijani/ustanak-strelac/scale-alignment/generation.json), da ponovno pokretanje ne vrati stare prekrupne poze. Završni atlasi i tačka pucnja već su pripremljeni; proveriti očuvanje reda hoda, oslonca i identičnih krajnjih poza `crouch` → `standUp` → `idle`. Codex ne menja skripte.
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

<a id="ig-40"></a>
### IG-40 · Predaja započetog koda za smrt 2D aviona

Claude preuzima postojeće izmene iz zasebnog WIP komita na `main`, radi prenosa na drugu mašinu. Pre završnih provera uskladiti lokalne komite sa novijim udaljenim `main`. Codex je zaustavio kodiranje prema [podeli uloga](../AGENTS.md); ovo je predaja postojećih izmena, bez tvrdnje da je kod završen ili da su završne provere prošle. Odobreni art Fiata CR.42 i IMAM-a Ro.57 ostaje sačuvan. Ne počinjati posao iznova: prvo utvrditi šta je već završeno i dovršiti samo ono što nedostaje.

- [ ] Pregledati [zajedničku fiziku pada i udara](../core/gameplay/bodies/aircraft/wreck.js) i njenu primenu na lovce, bombardere, izviđača i Potez. Ugovor je u [arhitekturi](ARHITEKTURA.md#standardna-stanja-aktera): dodir obrisa s tlom, jedan događaj udara, nizak odskok i kratko klizanje zavisni od brzine, zatim smirivanje; hladni `wreck` miruje bez efekata.
- [ ] Pregledati [prikaz aviona iz atlasa](../core/actor/aircraft/PictureAircraftSprite.js), zadržavanje olupine posle udara, oslonac na tlu i Potezov prelaz `falling` → `dead`; završni vizuelni pregled ostalih aviona posle uopštavanja nije urađen.
- [ ] Proveriti pokrivenost svih 2D aviona, posebno starijeg [Airplane](../core/objects/Airplane.js) u Ustanku i pogleda odozgo; dopuniti povezivanje gde je potrebno, uz jednu zajedničku logiku i podatke za razlike.
- [ ] Pregledati i po potrebi dopuniti [zajedničke provere pada](../tests/unit/aircraftCrash.test.js), [italijanske avione](../tests/unit/italianAircraftArt.test.js), provere pojedinačnih tela i [Franju Kluza](../tests/unit/franjoKluz.test.js). Posebno proveriti izmenu testa položaja aerodroma, koji sada izoluje borbu da bi proveravao živ let; ne predstavljati ga kao proveru preživljavanja. Izvršiti odgovarajuće provere i uskladiti dokumentaciju pre zatvaranja stavke.

## Ideje za kasnije

- **Claude — Molotovljev koktel u Otpisanima:** vlasnik je obezbedio crtež i traži povezivanje sa igrom. [Zapaljena flaša](../assets/images/game-ready/predmeti/molotov/lit.webp) je u katalogu, pripremljena je i [nezapaljena](../assets/images/game-ready/predmeti/molotov/unlit.webp); [poreklo, mere i priprema](../assets/images/sources/predmeti/molotov/ocal/source.json). U [ThrownGrenade](../scenes/otpisani/ThrownGrenade.js) i [Main](../scenes/otpisani/Main.js) zameniti današnji svežanj bombi Molotovljevim koktelom. Pogodak pali tenk i oklopna vozila, koja izgore za nekoliko sekundi; koristiti postojeći zajednički plamen i logiku oštećenja, bez kopiranja koda po vozilu. Sačuvati putanju bacanja, potrošnju i dopunu zaliha, dogovoreno dejstvo na pešadiju i uslove završetka; proveriti jedan udar po bacanju, oba smera vozila, pauzu, reset i konačnu hladnu olupinu. Codex je pripremio slike i katalog; kodiranje preuzima Claude.
- **Claude — prskanje vode:** [nacrtani atlas](../assets/images/game-ready/effects/water-splash/splash.webp) je u katalogu; povezati ga umesto proceduralnog vodenog pogotka u [WaterEffects](../scenes/camac/WaterEffects.js), preko postojećeg zajedničkog prikaza efekata. [Metapodaci](../assets/images/sources/effects/water-splash/generation.json) daju sidrište i osam faza od ukupno 640 ms; poslednje četiri prazne ćelije služe samo pauzi kataloškog ponavljanja. Proveriti položaj na vodi, skaliranje, pauzu i uklanjanje posle kraja; trag čamca je zaseban efekat.
- **Čamac:** dodatni desanti na Brač, Mljet i Korčulu ([kontekst](KONTEKST.md#assault-on-šolta-čamac)), uz istorijsku proveru.
- **Battle for Jablanica:** kampanja kroz Prozor, Ramu i Jablanicu, možda i zasedu kod Drežnice, sa kolonom kamiona koja se probija putem uz reku; svaka etapa sa svojim događajem ([istorijske granice](ISTORIJA.md#neretva-februar-1943--polazište-za-battle-for-jablanica)).

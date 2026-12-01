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
| 5 | [IG-39](#ig-39) | Drugi igrač u Partisan Squadron i Trieste Operation | Claude | 🔄 In progress |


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

- [ ] Minobacač iz Ustanka: dodati `damaged` stanje.
- [ ] Fiat CR.42 i IMAM Ro.57: oštećeno stanje i olupina.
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
### IG-39 · Drugi igrač u Partisan Squadron i Trieste Operation

Igre se igraju samo tastaturom, pa drugi igrač deli tastaturu po rasporedu iz Uprising in Montenegro i Syrmian Front ([levi i desni igrač](../core/io/keys.js)). Igraju zajedno, protiv računara; kartica dobija oznaku 2P u [games.js](../games.js).

**Partisan Squadron** ([scena](../scenes/vis/Main.js)). Pravila: rezultat je zajednički; oboren avion ispada do sledećeg aerodroma, gde se vraća popravljen; poraz nastaje kad su oborena oba, a pobeda kad bar jedan sleti na Vis. Dva igrača postoje samo uz tastaturu, kao u Syrmian Front.

- [x] Vlasnik odobrava tekst početnog ekrana: izbor „1 player” / „2 players”, pa izbor aviona za svakog igrača redom.
- [x] Tasteri: levi igrač WASD, Space puca, Q baca bombu; desni strelice, Enter puca, desni Shift baca bombu. Bombe se dodaju u [levi i desni raspored](../core/io/keys.js), a ekran prikazuje dva bloka kontrola kao Syrmian Front.
- [x] Scena drži spisak pilota umesto jednog `player`: telo, prikaz, upravljanje, zvuk motora i bačene bombe. Za svakog pilota rade polazak jedan pored drugog, dodaci i zdravlje koje pokupi, bomba oko onoga ko ju je bacio, sletanje, servis i štit na aerodromu. Jedan igrač je spisak sa jednim pilotom, bez posebnog puta kroz kod.
- [x] Protivnici u [talasima](../scenes/vis/Waves.js) pogađaju svakog živog pilota i nišane najbližeg; cilj se bira u sceni, bez izmene zajedničkog nišandžije.
- [x] HUD: zajednički rezultat, a zdravlje i bombe za svakog igrača na svojoj strani, bez preklapanja sa zdravljem glavnog protivnika gore desno.
- [x] Težina: jedan množilac u [podešavanjima](../scenes/vis/settings.js) daje protivnicima oko 50% više zdravlja u igri za dvojicu; broj aviona, formacije i putanje ostaju isti. Vrednost se proverava probom ili botom iz [TZ-01](#tz-01).
- [x] Kartica dobija `players: 2` u [games.js](../games.js) i pločicu 2P, a pravila idu u [KONTEKST](KONTEKST.md#partisan-squadron-vis).
- [x] Unit test: dva aviona se upravljaju nezavisno, protivnik gađa bližeg, oboren avion se vraća na aerodromu, a poraz nastaje tek kad padnu oba.
- [ ] Trieste Operation: dva tenka zajedno idu ka Trstu.

## Ideje za kasnije

- **Molotovljev koktel u Otpisanima:** protiv tenka i oklopnih vozila, koje zapali da izgore za nekoliko sekundi, umesto današnjeg svežnja bombi; čeka sliku flaše i plamena na vozilu.
- **Rekviziti:** olupina poljskog topa kao zaseban rekvizit bojišta; nov efekat vode, jer je raniji proceduralni odbačen.
- **Čamac:** dodatni desanti na Brač, Mljet i Korčulu ([kontekst](KONTEKST.md#assault-on-šolta-čamac)), uz istorijsku proveru.
- **Battle for Jablanica:** kampanja kroz Prozor, Ramu i Jablanicu, možda i zasedu kod Drežnice, sa kolonom kamiona koja se probija putem uz reku; svaka etapa sa svojim događajem ([istorijske granice](ISTORIJA.md#neretva-februar-1943--polazište-za-battle-for-jablanica)).

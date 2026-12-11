# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [IGRE](IGRE.md) i README igre, [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

**Zajednički poslovi**

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| 1 | [CK-08](#ck-08) | Provera stanja arhitekture i tehničkog duga | Claude | 📋 TODO |
| 2 | [AR-48](#ar-48) | Oznake kao dodaci koje vlasnik postavlja u katalogu, za vozila, avione i likove | Claude | 📋 TODO |
| 3 | [AR-50](#ar-50) | Novi art: slike igrača u prvom licu sa automatom i puškomitraljezom | Codex | 📋 TODO |
| 4 | [AR-51](#ar-51) | Spisak 3D modela iz igara sa običnim teksturama, bez pixel art izgleda | — | 📋 TODO |
| 5 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |

**Razrađivanje igara**

| # | ID | Igra | Posao | Ko | Status |
|---|---|---|---|---|---|
| 1 | [IG-42](#ig-42) | Bihać Republic | Avantura: igrač traži zasedanje AVNOJ-a, usput sreće Tita, završava u rekonstruisanoj dvorani | Claude | 📋 TODO |
| 2 | [IG-44](#ig-44) | Physics-vehicle | Lak teren, izbor terenskog vozila, pa poruka štabu pre isteka vremena | Claude | 📋 TODO |
| 3 | [IG-43](#ig-43) | Spomenici | Virtuelni muzej na otvorenom: lak teren, raspored, novi spomenici, kretanje i pasoš posetioca | Claude | 📋 TODO |

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

<a id="todo"></a>
## Zajednički poslovi

<a id="ck-08"></a>
### CK-08 · Arhitektura i tehnički dug

Pregled zajedničkog koda je urađen: [ARHITEKTURA](ARHITEKTURA.md) je usklađena sa kodom, mrtav kod i jedini izuzetak u ESLint-u su uklonjeni, a slučajni brojevi sa semenom i ublažavanje (`seeded`, `smoothstep` u [utils](../core/utils.js)) imaju po jedno mesto. Deo koji traži više rada od jednog prolaza je ispod.

- [ ] Claude: `npm run verify` u pripremi komita, posle izmena ovog pregleda.
- [ ] Claude: **pixel art tekstura** se podešava ručno na 12 mesta u `core3d/`, `catalog/` i `scenes/` (boja, oštri pikseli, mipmap), uz [loadPixelArt](../core3d/assets/pixelArt.js) koji radi isto pri učitavanju. Jedna funkcija `pixelate(texture)` tamo sklanja ponavljanje; svako mesto se proverava, jer neka ne postavljaju mipmap. Cena: oko sat, mali rizik.
- [ ] Claude: **presek zraka i kutije** postoji u tri varijante, u [ray.js](../core/collision/ray.js), [sweep.js](../core/collision/sweep.js) i [hits.js](../core/gameplay/bodies/projectiles/hits.js), koje se razlikuju u tome da li dodir ivice pogađa. Spajanje u jednu funkciju sa izborom dodira; cena oko dva sata, srednji rizik, jer ivice odlučuju pogotke, pa ga štite postojeći testovi.
- [ ] Claude: **sopstveni resursi preko `scope`**: što pravi svoju geometriju, materijal ili teksturu, kao dodatak u katalogu, prima `scope` kao [izgledi aviona](../core3d/actor/aircraft/bomberLooks.js) i predaje mu oslobađanje, pa skidanje dodatka oslobađa samo ono što je on napravio, a deljene modele iz keša ne dira. Prvi slučaj su [oznake](../core3d/markings.js), koje sada pri svakom uključenju ostave novu geometriju; radi se posle posla na oznakama koji je u toku. Cena: oko sat, mali rizik.

<a id="ar-48"></a>
### AR-48 · Oznake kao dodaci koje vlasnik postavlja u katalogu

Oznake vojske su dodaci koje vlasnik sam postavlja u katalogu, umesto da budu upečene u model, za vozila, avione i likove (vlasnik). Provereno na reviziji `6f80a50d`.

**Obim.** Ulaze oznake koje danas pravi skript (krst, crvena zvezda, bela zvezda, broj kupole, zvezda sa trakama) na 57 modela (28 tenkova, 24 vozila, 5 aviona) i iste oznake na likovima; nove oznake za likove ne ulaze (vlasnik). Ne ulaze oznake nacrtane u slici modela, ni čuvanje bez izvoza fajla (sajt nema server).

**Predlog rešenja.**
- Igra lepi oznake posle učitavanja, u [loadModel](../core3d/loaders.js#L317), pomoću `DecalGeometry` iz three.js ([libs](../libs/three/examples/jsm/geometries/DecalGeometry.js)): zrak nađe mesto, oznaka se pravi kao mreža na tom delu i postaje njegovo dete, pa se okreće sa kupolom. Sve oznake jednog dela su jedna mreža sa materijalom `Markings`, pa ostaje jedno crtanje po delu, kao sada.

- [ ] **AR-48-04 · Likovi · 1-1,5 dan.** Na liku (FBX sa kostima) oznaka se lepi na kost najbližu mestu klika, pa prati telo u pokretu; savijeni deo (rukav u laktu) oznaka ne prati, pa se biraju mesta na kapi, grudima i ramenu. Gotovo kad: crvena zvezda postavljena na kapu partizana ostaje na kapi u hodu i trčanju, na snimcima iz kataloga.

Oznake se u katalogu pomeraju i menjaju veličinu u „Pozicioniranju” pod „Dodacima”, kao dodaci vojnika ([markingTuning.js](../catalog/markingTuning.js)); dugme za kopiranje daje mesto za `data/markings.json`.

**Rizici.** `DecalGeometry` pri učitavanju preseca sve trouglove dela: na modelu do 10.000 trouglova to je trenutak, ali se meri na najtežem modelu; ako je sporo, mreža oznaka se čuva posle prvog pravljenja i deli između primeraka istog modela.

<a id="ar-50"></a>
### AR-50 · Novi art

- [ ] Codex: slike igrača u prvom licu sa automatom (MP 40) i sa puškomitraljezom, po uzoru na sadašnju sliku sa puškom [savo.png](../assets/images/ui/savo.png), prvo za [Rajlovac](../scenes/rajlovac/Main.js); savo.png je crtao alat za slike koji Claude Code nema.

<a id="ar-51"></a>
### AR-51 · Modeli bez pixel art izgleda

Modeli kojima pixel art još nije nacrtan:

1. **Oznake u slici**, odvajanje u dodatke traži proveru u pregledaču ([veština](../.agents/skills/game-actor-art-3d/SKILL.md#oznake-odvojene-od-teksture)): [Sd.Kfz. 222](http://localhost:8080/pages/catalog.html#3d/oklopna-vozila/sd-kfz-222) (dva krsta i tablica).
2. [Hotchkiss H35](http://localhost:8080/pages/catalog.html#3d/tenkovi/hotchkiss-h35): oznake su odvojene u dodatke, a pixel art iz [izvornika](../assets/models/tank/hotchkiss-h35/paint-source.png) još nije nacrtan.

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

- [ ] Claude: igrač usput pita razne likove, koji ga upućuju dalje, i rešava sporedne zadatke; bez borbe.
- [ ] Claude: kurir zamoli igrača da odnese izveštaj u Vrhovni štab, gde igrač slučajno zatekne Tita, u izgledu „Komandant” iz [kataloga](http://localhost:8080/pages/catalog.html#3d/vojnici/partizani/drug-tito), bez maršalskih oznaka (maršal od 1943); Tito mu kaže gde je zasedanje, što je poslednji trag pre dvorane.
- [ ] Claude: dvorana Prvog zasedanja AVNOJ-a, 26–27. novembra 1942, po istorijskim fotografijama ([istorija](../scenes/bihac/README.md#bihać-novembar-1942)): raspored, zastave, parole i portreti, delegati na klupama; ulazak u nju je pobeda.

<a id="ig-44"></a>
### IG-44 · Scena physics-vehicle

Scena iz grupe Others na naslovnoj ([scena](../scenes/physics-vehicle/)) postaje igra u kojoj partizan vozi terensko vozilo po svom izboru preko brda i skakaonica i nosi poruku štabu pre isteka vremena.

- [ ] Claude: [teren](../assets/models/nature/wiki-terrain/README.md) od 69.640 trouglova je ogroman problem i ne sme ostati u igri (vlasnik), ni spušten pod 50.000: igra dobija lak teren sa ređom mrežom gde je ravno, a model izlazi iz igre ([cilj](OPTIMIZACIJA.md#ciljevi)).
- [ ] Otvoreno (vlasnik): kako bi igrač kasnije mogao da pređe u oklopno vozilo; treba smisliti.
- [ ] Claude: put od polaska do štaba preko reljefa, sa skakaonicama, vremenom na ekranu, porazom kad vreme istekne i pobedom na cilju; mesto i godina po [istorijskoj vernosti](IGRE.md#istorijska-vernost), okvir u [IGRE](IGRE.md), tekstovi u [texts.js](../scenes/texts.js).
- [ ] Claude: igrač na početku nivoa bira terensko vozilo, kao avion u [Ratweeku](../scenes/ratweek/startScreen.js) (vlasnik), npr. Kübelwagen, brži i lakši, ili oteti oklopni automobil [Sd.Kfz. 222](../assets/models/vehicle/armored-car/sdkfz-222/), sporiji i teži, ali otporniji na udarce; svako sa svojom brzinom i težinom u fizici.

<a id="ig-43"></a>
### IG-43 · Scena Spomenici

Scena iz grupe Others na naslovnoj ([scena](../scenes/spomeniks/)) postaje virtuelni muzej na otvorenom, u kom posetilac obilazi najpoznatije jugoslovenske spomenike. Vlasnik je odobrio raspored ispod.

**Prostor.** Scena već stoji na reljefu Jugoslavije ([yu-crop](../assets/images/heightmaps/yu-crop.png)), pa svaki spomenik stoji na svom približnom geografskom mestu, a razmak se sabija toliko da hod od jednog do drugog traje 20–40 s. Svaki spomenik ima svoj uređen plato sa ambijentom svog kraja; između njih vodi staza (pojas tla druge boje), sa putokazima i daljinom do sledećeg.

**Spomenici.** Već ih imamo pet ([Spomenik.js](../core3d/actor/buildings/Spomenik.js)); predlog su četiri nova:

| Spomenik | Mesto i godina | Ambijent platoa | Izrada |
|---|---|---|---|
| Kosmaj (imamo) | Kosmaj, 1971 | proplanak u listopadnoj šumi | — |
| Kadinjača (imamo) | kod Užica, 1979 | kamenita kosa, borovi | — |
| Podgarić (imamo) | Moslavačka gora, 1967 | livada na blagom brdu | — |
| Ilirska Bistrica (imamo) | Slovenija, 1965 | kraški kamen, suva trava | — |
| Kosovska Mitrovica (imamo) | Kosovo, 1973 | brdo iznad grada | — |
| Tjentište | dolina Sutjeske, 1971 | kanjon, Maglić u pozadini, bukova šuma | dva rasečena kamena bloka: prost model iz Blender skripta |
| Kozara (Mrakovica) | Kozara, 1972 | krug proplanka u gustoj šumi | prsten uspravnih stubova sa prorezima: prost |
| Kameni cvet | Jasenovac, 1966 | ravna livada uz Savu, vrbe, staza od železničkih pragova | ljuska cveta |
| Bubanj | Niš, 1963 | park sa stazom | tri pesnice |

**Kretanje.** Hod iz trećeg lica, kao sada, i trk; mapa muzeja (dugme) sa stanicama, na koju se klikne i posetilac se prebaci do platoa. Kada posetilac stigne na plato, kamera jednom kratko obiđe spomenik, pa vraća kontrolu.

**Elementi igre.** Pasoš posetioca: pečat za svaki obiđen spomenik (zadrška na platou), brojač „3/9” i završni ekran kad su svi obiđeni. Kartica na platou: ime, mesto, godina, autor i događaj kome je posvećen, iz [texts.js](../scenes/texts.js). Foto režim: bez interfejsa, slobodna kamera.

**Animacije i ambijent.** Zastave već vijore; dodati ptice nad šumom, oblake koji se kreću, maglu u dolinama i počasnu stražu na ulazu (postojeći pozdrav).

- [ ] Claude: [teren](../assets/models/nature/yu-crop-terrain/README.md) od 50.302 trougla je ogroman problem i ne sme ostati u igri (vlasnik), ni spušten pod 50.000: igra dobija lak teren, npr. iz postojeće visinske slike (`yu-crop.png`) sa ređom mrežom gde je ravno, a model izlazi iz igre ([cilj](OPTIMIZACIJA.md#ciljevi)).
- [ ] Claude: tekstovi kartica i pečata po istorijskim izvorima ([istorijska vernost](IGRE.md#istorijska-vernost)) i podacima o spomenicima sa [mudroljub.github.io/spomeniks](https://mudroljub.github.io/spomeniks/); vlasnik ih pregleda kad scena bude gotova.
- [ ] Claude: podaci spomenika na jednom mestu (mesto na reljefu, plato, ambijent) u [Spomenik.js](../core3d/actor/buildings/Spomenik.js), raspored platoa i staza na reljefu, putokazi.
- [ ] Claude: novi spomenici Tjentište, Kozara, Kameni cvet i Bubanj, svaki kao model sa README-om i pričom u katalogu ([Spomenici](http://localhost:8080/pages/catalog.html#3d/scenografija/spomenici/spomenik-na-kosmaju)).
- [ ] Claude: mapa muzeja sa prelaskom do stanice, kratak obilazak kamerom, pasoš sa pečatima i završni ekran.
- [ ] Claude: ambijent svakog platoa (drveće, kamen, trava, magla) i animacije (ptice, oblaci, straža).
- [ ] Claude: dugme koje menja dan i noć; noću spomenike osvetljavaju reflektori odozdo, a nebo ima zvezde.

## Ideje za kasnije

Ne rade se sada (vlasnik).

- Nivoi sa diverzijama: miniranje pruge i dizanje voza u vazduh.

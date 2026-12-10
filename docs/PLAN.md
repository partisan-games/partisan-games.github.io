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

Pre novih igara, posle olakšanja i učitavanja po potrebi, jer ti poslovi menjaju zajednički kod koji se proverava.

- [ ] Claude: pregledati zajednički kod (`core/`, `core3d/`, `ui/`, `catalog/`) prema [ARHITEKTURA](ARHITEKTURA.md): da li se dokument i kod slažu, dupliran kod na tri i više mesta, mrtav kod, delovi koji rade dva posla, preskočeni ili zastareli testovi, izuzeci u ESLint-u.
- [ ] Claude: ono što jasno proizlazi iz pravila ispraviti odmah, sa testovima po [TESTING](TESTING.md); veće prepravke upisati kao zasebne stavke ovog plana, sa razlogom i cenom.
- [ ] Gotovo kad: ARHITEKTURA opisuje stvarni kod, `npm run verify` prolazi, a spisak preostalog duga je u planu.

<a id="ar-48"></a>
### AR-48 · Oznake kao dodaci koje vlasnik postavlja u katalogu

Oznake vojske su dodaci koje vlasnik sam postavlja u katalogu, umesto da ih [glb-decals.py](../scripts/glb-decals.py) upeče u model, za vozila, avione i likove (vlasnik). Provereno na reviziji `6f80a50d`.

**Obim.** Ulaze oznake koje danas pravi skript (krst, crvena zvezda, bela zvezda, broj kupole, zvezda sa trakama) na 57 modela (28 tenkova, 24 vozila, 5 aviona) i iste oznake na likovima; nove oznake za likove ne ulaze (vlasnik). Ne ulaze oznake nacrtane u slici modela, ni čuvanje bez izvoza fajla (sajt nema server).

**Predlog rešenja.**
- Jedan zapis, `data/markings.json`: po fajlu modela spisak oznaka `{ mark, part, start, towards, width, up }`, isti oblik koji skript već koristi ([glb-decals.py:60](../scripts/glb-decals.py#L60)), sa `part` kao imenom dela na koji oznaka ide (`turret`, kost lika); broj kupole po modelu kao `number`.
- Slika oznaka se crta u pregledaču, na platnu, istim oblicima kao `picture()` ([glb-decals.py:288](../scripts/glb-decals.py#L288)), pa broj kupole može biti bilo koji.
- Igra lepi oznake posle učitavanja, u [loadModel](../core3d/loaders.js#L317), pomoću `DecalGeometry` iz three.js ([libs](../libs/three/examples/jsm/geometries/DecalGeometry.js)): zrak nađe mesto, oznaka se pravi kao mreža na tom delu i postaje njegovo dete, pa se okreće sa kupolom. Sve oznake jednog dela su jedna mreža sa materijalom `Markings`, pa ostaje jedno crtanje po delu, kao sada.

- [x] **AR-48-00 · Do 17.** Njegove oznake nacrtane u slikama (krstovi, kukasti krst, NDH šahovnica) izbrisane su iz slika i postale dodaci: [markings.js](../core3d/markings.js) ih lepi pomoću `DecalGeometry` na mesta iz [markings.json](../data/markings.json), slike crta [marking-pictures.py](../scripts/marking-pictures.py), a u katalogu su „Dodaci”: nemačke, NDH i partizanske oznake, pa Do 17 ima jedan pixel art uz sve (vlasnik). AR-48-01 nastavlja od ovog modula. Isto važi za sva vozila i tenkove: varijacija je samo boja (npr. zelena ili crna), a oznake svih frakcija su dodaci (vlasnik).
- [x] **AR-48-00b · Fieseler Storch.** Četiri krsta iz slike (bokovi trupa, strane repa) izbrisana su i postala dodaci na istim mestima i iste veličine; model ima samo pixel art. Pravilo (vlasnik): dodaci prenose tačno oznake koje je slika imala, a ne zajednički komplet za sve avione; postupak je u [veštini 3D arta](../.agents/skills/game-actor-art-3d/SKILL.md#oznake-odvojene-od-teksture).
- [ ] **AR-48-01 · Lepljenje u igri · 1 dan.** Novi `core3d/markings.js`: crta sliku oznaka, iz `data/markings.json` pravi mreže na delovima modela i spaja ih po delu; poziva se iz `loadModel` samo za fajlove koji imaju zapis. Uzor: `marked()` u [glb-decals.py:422](../scripts/glb-decals.py#L422). Gotovo kad: unit test za `core3d/markings.js` prolazi, a jedan tenk (T-34-85) sa zvezdom iz JSON-a, bez upečenih oznaka, u katalogu izgleda kao sada i zvezda se okreće sa kupolom (`npm run probe`, `click:#canvas-3d`, `ArrowLeft:2000`). Zamke: oznaka ne sme tonuti u oklop (odmak ili `polygonOffset`); katalog bez teksture sakriva materijal po imenu `Markings` ([untextured.js:5](../catalog/untextured.js#L5)); izgoreli tenk menja materijale ([tankCondition.js:53](../core3d/actor/derived/tankCondition.js#L53)), pa i oznake moraju da potamne.
- [ ] **AR-48-02 · Prelaz postojećih oznaka · 0,5 dana.** Zapisi iz `MARKINGS` u [glb-decals.py](../scripts/glb-decals.py) prelaze u `data/markings.json`, upečene mreže `Markings` i `turret-markings` se brišu iz 57 modela, a skript ide u Kantu, uz izmenu [OBRADA-3D](OBRADA-3D.md#oznake-vojske). Gotovo kad: nijedan GLB nema materijal `Markings`, a snimci pre i posle istih modela u katalogu (krst, zvezde, broj, avion) pokazuju oznake na istom mestu; `npm run check` i katalog testovi prolaze.
- [ ] **AR-48-03 · Postavljanje u katalogu · 1 dan.** Dugme „Oznake” u priči modela: izbor oznake, klik na model je postavlja, točkić menja veličinu, tasteri je okreću, Delete briše; dugme „Izvezi” preuzima ceo `markings.json`, koji vlasnik stavi u `data/`. Gotovo kad: vlasnik postavi zvezdu na tenk, izveze fajl, i posle osvežavanja je vidi na istom mestu u katalogu i u igri koja koristi taj tenk.
- [ ] **AR-48-04 · Likovi · 1-1,5 dan.** Na liku (FBX sa kostima) oznaka se lepi na kost najbližu mestu klika, pa prati telo u pokretu; savijeni deo (rukav u laktu) oznaka ne prati, pa se biraju mesta na kapi, grudima i ramenu. Gotovo kad: crvena zvezda postavljena na kapu partizana ostaje na kapi u hodu i trčanju, na snimcima iz kataloga.

Ukupno 3,5 do 4 dana; koraci idu redom, jer svaki koristi prethodni.

**Rizici.** `DecalGeometry` pri učitavanju preseca sve trouglove dela: na modelu do 10.000 trouglova to je trenutak, ali se meri na najtežem modelu; ako je sporo, mreža oznaka se čuva posle prvog pravljenja i deli između primeraka istog modela.

<a id="ar-50"></a>
### AR-50 · Novi art

- [ ] Codex: slike igrača u prvom licu sa automatom (MP 40) i sa puškomitraljezom, po uzoru na sadašnju sliku sa puškom [savo.png](../assets/images/ui/savo.png), prvo za [Rajlovac](../scenes/rajlovac/Main.js); savo.png je crtao alat za slike koji Claude Code nema.

<a id="ar-51"></a>
### AR-51 · Modeli bez pixel art izgleda

3D modeli koje igre zaista učitavaju, po kodu scena, sa običnim teksturama i bez pixel art izgleda u katalogu (vlasnik). Izostavljeni su modeli samo sa obojenim materijalom i oni koji već imaju pixel art, makar delimično (likovi sa pixel art izgledom, B-24, B-25 i Do 17, kuća sa fasadom), kao i B-17, kome tekstura daje samo oznake, a one prelaze u dodatke ([AR-48](#ar-48)). Redosled je redosled izrade: prvo ono što igrač gleda izbliza ili kao glavni predmet igre, a unutar toga najlošija tekstura, merena u pikselima teksture po metru modela (vlasnik). Stavka koja ima više modela radi se zajedno; gustina nije izmerena gde nije navedena.

1. **Spomenici** (Spomenici): [na Kosmaju](http://localhost:8080/pages/catalog.html#3d/scenografija/spomenici/spomenik-na-kosmaju), [na Kadinjači](http://localhost:8080/pages/catalog.html#3d/scenografija/spomenici/spomenik-na-kadinjaci), [u Ilirskoj Bistrici](http://localhost:8080/pages/catalog.html#3d/scenografija/spomenici/spomenik-u-ilirskoj-bistrici), [na Podgariću](http://localhost:8080/pages/catalog.html#3d/scenografija/spomenici/spomenik-na-podgaricu), [u Kosovskoj Mitrovici](http://localhost:8080/pages/catalog.html#3d/scenografija/spomenici/spomenik-u-kosovskoj-mitrovici); glavni predmet igre, a obučeni su samo u ponavljajući beton od 394 do 1.024 px.
2. **Rajlovac**, mete i aerodrom: [Fieseler Storch](http://localhost:8080/pages/catalog.html#3d/avioni/fieseler-storch), [lučni hangar](http://localhost:8080/pages/catalog.html#3d/scenografija/aerodrom/lucni-hangar), [hangar sa krovom na dve vode](http://localhost:8080/pages/catalog.html#3d/scenografija/aerodrom/hangar-sa-krovom-na-dve-vode), [poljsko sklonište](http://localhost:8080/pages/catalog.html#3d/scenografija/aerodrom/poljsko-skloniste), [kanister](http://localhost:8080/pages/catalog.html#3d/scenografija/aerodrom/kanister).
3. **Vozovi**, svi 34 px/m: u Partizanskoj pruzi [Proleterka](http://localhost:8080/pages/catalog.html#3d/vozovi/lokomotive/proleterka), [drveni vagon](http://localhost:8080/pages/catalog.html#3d/vozovi/vagoni/drveni-vagon) i [niska platforma](http://localhost:8080/pages/catalog.html#3d/vozovi/vagoni/niska-platforma); u Ratweeku [BR 50](http://localhost:8080/pages/catalog.html#3d/vozovi/lokomotive/br-50), [teretni](http://localhost:8080/pages/catalog.html#3d/vozovi/vagoni/teretni-vagon) i [stari teretni vagon](http://localhost:8080/pages/catalog.html#3d/vozovi/vagoni/stari-teretni-vagon).
4. **Ju 52** (Drvar): [Ju 52](http://localhost:8080/pages/catalog.html#3d/avioni/ju-52) 27 px/m.
5. **Pruga:** [uska pruga](http://localhost:8080/pages/catalog.html#3d/scenografija/pruga/uska-pruga) 26 px/m, [drveni most](http://localhost:8080/pages/catalog.html#3d/scenografija/selo/drveni-most) i [vodotoranj](http://localhost:8080/pages/catalog.html#3d/scenografija/selo/vodotoranj) (Partizanska pruga); [pruga sa retkim pragovima](http://localhost:8080/pages/catalog.html#3d/scenografija/pruga/pruga-retki-pragovi) 51 i [most](http://localhost:8080/pages/catalog.html#3d/scenografija/pruga/most) 102 px/m (Ratweek).
6. **Drveće:** [mlado listopadno drvo](http://localhost:8080/pages/catalog.html#3d/scenografija/drvece/mlado-listopadno-drvo) 37, [lipa](http://localhost:8080/pages/catalog.html#3d/scenografija/drvece/lipa) 43, [hrast](http://localhost:8080/pages/catalog.html#3d/scenografija/drvece/hrast) 51, [vitka vrba](http://localhost:8080/pages/catalog.html#3d/scenografija/drvece/vitka-vrba) 64 px/m (Kraljevo); [listopadno drvo](http://localhost:8080/pages/catalog.html#3d/scenografija/drvece/listopadno-drvo) 51 i [nagoreli hrast](http://localhost:8080/pages/catalog.html#3d/scenografija/drvece/nagoreli-hrast) 73 px/m (Kraljevo, Drvar).
7. **Ratweek**, ciljevi na trasi: [topovska kula lowpoly](http://localhost:8080/pages/catalog.html#3d/scenografija/gradjevine/topovska-kula-lowpoly), fabrika (nema priču u katalogu), [Flakvierling 38](http://localhost:8080/pages/catalog.html#3d/artiljerija/flakvierling-38) (i Partizanska pruga), kolona: [Sd.Kfz. 222](http://localhost:8080/pages/catalog.html#3d/oklopna-vozila/sd-kfz-222), [Panzer III lowpoly](http://localhost:8080/pages/catalog.html#3d/tenkovi/panzer-iii-lowpoly). Lovac [Bf 109 lowpoly 2](http://localhost:8080/pages/catalog.html#3d/avioni/bf-109-lowpoly-2) leti i u Partizanskoj pruzi.
8. **Drvar:** [crkva](http://localhost:8080/pages/catalog.html#3d/scenografija/gradjevine/crkva) 68 px/m (i Kraljevo); ruine: [ostatak zida](http://localhost:8080/pages/catalog.html#3d/scenografija/ruine/ostatak-zida) i [razrušeni zid](http://localhost:8080/pages/catalog.html#3d/scenografija/ruine/razruseni-zid) 85, [porušena kuća](http://localhost:8080/pages/catalog.html#3d/scenografija/ruine/porusena-kuca) 85, [ruševina zgrade](http://localhost:8080/pages/catalog.html#3d/scenografija/ruine/rusevina-zgrade) 106, [porušena kamena kuća](http://localhost:8080/pages/catalog.html#3d/scenografija/ruine/porusena-kamena-kuca) 171 px/m.
9. **Kuće grada** (Drvar, a Kraljevo i Partizanska pruga po nekoliko): [gradska zgrada](http://localhost:8080/pages/catalog.html#3d/scenografija/kuce-grada/gradska-zgrada) (i Kraljevo) i [stambena zgrada](http://localhost:8080/pages/catalog.html#3d/scenografija/kuce-grada/stambena-zgrada) 79, [zgrada](http://localhost:8080/pages/catalog.html#3d/scenografija/kuce-grada/zgrada) 102, [kuća sa radnjom](http://localhost:8080/pages/catalog.html#3d/scenografija/kuce-grada/kuca-radnja) i spratnica (nema priču u katalogu) 114, [kamena prizemnica](http://localhost:8080/pages/catalog.html#3d/scenografija/kuce-grada/kamena-prizemnica) 158, [kuća](http://localhost:8080/pages/catalog.html#3d/scenografija/kuce-grada/kuca) i [kuća sa tremom](http://localhost:8080/pages/catalog.html#3d/scenografija/kuce-grada/kuca-trem) 171, [kamena kuća](http://localhost:8080/pages/catalog.html#3d/scenografija/kuce-grada/kamena-kuca) 173, [brvnara](http://localhost:8080/pages/catalog.html#3d/scenografija/kuce-grada/brvnara) 190 px/m, [stara kuća](http://localhost:8080/pages/catalog.html#3d/scenografija/kuce-grada/stara-kuca) 636 px/m; kamena prizemnica, kamena kuća, brvnara i stara kuća su i u Partizanskoj pruzi. Samo Kraljevo: [sud](http://localhost:8080/pages/catalog.html#3d/scenografija/kuce-grada/sud-u-kraljevu) 102 px/m.
10. **Logor** (Crveni krst), jedan atlas, 146 px/m: [zidana zgrada](http://localhost:8080/pages/catalog.html#3d/scenografija/gradjevine/zidana-zgrada), [stražarska kula](http://localhost:8080/pages/catalog.html#3d/scenografija/gradjevine/strazarska-kula) (i Rajlovac), [žičana ograda](http://localhost:8080/pages/catalog.html#3d/scenografija/ograde-i-kapije/zicana-ograda) (i Kraljevo), [ugao ograde](http://localhost:8080/pages/catalog.html#3d/scenografija/ograde-i-kapije/ugao-ograde), [stub ograde](http://localhost:8080/pages/catalog.html#3d/scenografija/ograde-i-kapije/stub-ograde), [bodljikava žica](http://localhost:8080/pages/catalog.html#3d/scenografija/zakloni/bodljikava-zica), [kapija](http://localhost:8080/pages/catalog.html#3d/scenografija/ograde-i-kapije/kapija), [drveni zaklon](http://localhost:8080/pages/catalog.html#3d/scenografija/zakloni/drveni-zaklon).
11. **Kraljevo:** [spomenik ratnicima](http://localhost:8080/pages/catalog.html#3d/scenografija/spomenici/spomenik-ratnicima) 171, [barikada džakova](http://localhost:8080/pages/catalog.html#3d/scenografija/zakloni/barikada-dzakova) (i Rajlovac) 171, [Hotchkiss H35](http://localhost:8080/pages/catalog.html#3d/tenkovi/hotchkiss-h35) 244 px/m, [Renault R35](http://localhost:8080/pages/catalog.html#3d/tenkovi/renault-r35); kamioni [Opel Blitz](http://localhost:8080/pages/catalog.html#3d/kamioni/opel-blitz) (i Rajlovac, Ratweek) i [Henschel 33](http://localhost:8080/pages/catalog.html#3d/kamioni/henschel-33) 85 px/m.
12. **Zakloni u Partizanskoj pruzi:** [štala](http://localhost:8080/pages/catalog.html#3d/scenografija/zakloni/stala) 102, [plast sena](http://localhost:8080/pages/catalog.html#3d/scenografija/zakloni/plast-sena) (i Rajlovac) 146, [plot](http://localhost:8080/pages/catalog.html#3d/scenografija/zakloni/plot) 213, [panj](http://localhost:8080/pages/catalog.html#3d/scenografija/zakloni/panj) i [složeni trupci](http://localhost:8080/pages/catalog.html#3d/scenografija/zakloni/slozeni-trupci) 284 px/m; [kamenje](http://localhost:8080/pages/catalog.html#3d/scenografija/zakloni/kamenje) i [suhozid](http://localhost:8080/pages/catalog.html#3d/scenografija/zakloni/suhozid) u ponavljajućem kamenu od 1.024 px.
13. **Sitni predmeti:** [džakovi peska](http://localhost:8080/pages/catalog.html#3d/scenografija/zakloni/dzakovi-peska) (Crveni krst, Drvar, Partizanska pruga) 256, [bure](http://localhost:8080/pages/catalog.html#3d/scenografija/tragovi-rata/bure) (Kraljevo, Drvar, Partizanska pruga) 256, [sanduk municije](http://localhost:8080/pages/catalog.html#3d/scenografija/tragovi-rata/sanduk-municije) (Kraljevo, Drvar) 320, [prva pomoć](http://localhost:8080/pages/catalog.html#3d/scenografija/predmeti/prva-pomoc) (Crveni krst) 1.280 px/m.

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

# PLAN

Otvoreni poslovi projekta, bez istorije.

| # | ID | Posao | Status |
|---|---|---|---|
| 1 | [KAT-LAKI-MODELI](#kat-laki-modeli) | Automatski odbiti lakši model nivoa koji nema dostupnu stavku u katalogu | 📋 TODO |
| 3 | [TENK-GRANATA](#tenk-granata) | Ista granata koja stvarno leti za igrača, neprijateljske tenkove i topove u 3D | 📋 TODO |

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

Urađena stavka se briše, a trajne odluke idu u matične dokumente. ID-jevi se ne koriste ponovo. [Podela znanja](DOCS.md#gde-pripada-znanje)

<a id="kat-laki-modeli"></a>
## KAT-LAKI-MODELI · Obavezna provera pre ulaska u nivo

Pravilo je već upisano u [katalog](KATALOG.md#lakši-model-prvo-u-katalog). Predlog sprovođenja proveravan je na reviziji `04fc1fb5` i postojećim izmenama radne kopije. Sadašnji [test pokrivenosti](../tests/unit/catalog/catalogCoverage.test.js#L98) poredi module, pa dva modela iz istog modula mogu proći sa jednom pričom. [CI](../.github/workflows/ci.yml) već pokreće `npm test`.

1. [ ] Popiši lakše mreže povezane sa nivoima i njihove javne stavke, uključujući modele za daljinu i modele koje igra koristi na svim udaljenostima. Prođi kroz zajedničke opise, odložena učitavanja i starije nazive kao `light.glb` i `model-far.glb`. Gde ista mreža nema javnu stavku, prvo je dodaj ili ukloni njenu vezu iz nivoa.
2. [ ] U zajedničkom opisu označi lakšu mrežu i poveži je sa ID-jem stavke koja je prikazuje. Izvedi popis kataloških putanja iz stvarnih priča i njihovih opisa, uz postojeći [generator indeksa](../scripts/catalogIndex.js). Nivo treba da koristi taj registrovani opis i istu normalizovanu putanju do GLB, FBX ili OBJ fajla. Dodaj proveru novih sirovih putanja do lakših resursa u kodu nivoa i zajedničkim učitavačima. Ime fajla koristi kao pomoć pri pronalaženju, uz izričitu oznaku u opisu modela.
3. [ ] Dodaj proveru u `npm test` i zahtevaj prolazak postojećeg CI posla pre spajanja. Provera pada ako se ukloni ili sakrije stavka, ako njen pregled pokazuje drugi fajl, ako putanja nedostaje ili ako nivo zaobiđe zajednički opis. Dokaži negativan slučaj na [Kukuruzu](../pages/catalog.html#3d/kukuruz), koji koristi lakšu mrežu na svim udaljenostima, i na zasebnom modelu za daljinu, pa potvrdi da njihove ispravne stavke i postojeći nivoi prolaze. Provera se izvršava van igre.

<a id="tenk-granata"></a>
## TENK-GRANATA · Granata koja leti, zajednička za sve 3D topove

**Stanje.** U 3D igrama postoje tri nepovezana načina pucanja topom:

- Igračev tenk u [Kraljevu](../scenes/kraljevo/Main.js) ([TankGun](../core3d/physics/TankGun.js#L95-L125)) već u trenutku opaljenja bira pogođeni cilj i tačku eksplozije, a granatu zatim samo pomera pravom linijom između njih ([TankGunModel](../core3d/physics/TankGunModel.js#L66-L80)). Meta koja se pomeri za vreme leta ipak je pogođena, a zaklon koji se nađe na putu ne zaustavlja granatu. Granata nema luk, pa punjenje ne određuje brzinu, nego mesto pada na tlu.
- Neprijateljski tenk ([EnemyTank](../core3d/actor/tank/EnemyTank.js#L174-L191)) i top ([EnemyGun](../core3d/actor/artillery/EnemyGun.js#L101-L119)) u [Kraljevu](../scenes/kraljevo/Main.js) i [Dalmaciji](../scenes/dalmatia/Main.js) ne ispaljuju granatu. Pogodak određuju bacanjem kocke u krug oko cilja, a ista logika je prepisana u obe klase. Igrač vidi blesak i eksploziju u istom trenutku ([EnemyTankModel](../core3d/actor/tank/EnemyTankModel.js#L53-L60), [EnemyGunModel](../core3d/actor/artillery/EnemyGunModel.js#L71-L79)), bez granate između, pa ne može da je izbegne. Promašaj blizu tenka ne nanosi nikakvu štetu, a direktan pogodak uvek nanosi punu.
- [Jablanica](../scenes/jablanica/Main.js#L183-L236) ispaljuje telo u Ammo fizici, sa padom i sudarom. Ono je vezano za scenu i ostaje van ovog posla, jer top sa tvrđave i fizičko bacanje kamenja čine posebnu mehaniku.

2D granate ([Shell](../core/gameplay/bodies/projectiles/Shell.js), [Cannonball](../core/gameplay/bodies/projectiles/Cannonball.js)) već lete sa padom i pogađaju ono što preseku na putu; to je uzor.

**Cilj.** Granata, a ne trenutak opaljenja, odlučuje o pogotku. Igrač i neprijatelji koriste isto telo: let pod padom, pogodak u prvo što presečeni deo putanje dodirne (zid, tlo ili meta) i eksplozija na tom mestu. Igrač vidi neprijateljsku granatu, može da je izbegne pokretom, a zaklon je zaustavlja.

**Odluke vlasnika koje ostaju.** Cev se ne podiže; punjenje nosi granatu dalje. Slabo punjenje pogađa niske stvari blizu, a puno ih preleće. Domet ostaje 20–120 m, a traka snage zadržava isto značenje.

1. [ ] **Zajednička granata u `core3d`.** Napravi telo koje leti po koraku `dt`: pad sa igrinim faktorom kao `Shell.fall`, deo putanje jednog koraka proveren zrakom kroz čvrsta tela sveta i proverom udaljenosti od živih meta (`hitWidth`), kao u sadašnjem [`aim`](../core3d/physics/TankGun.js#L95-L118). Eksploziju sa štetom po udaljenosti i odbacivanjem labavih tela premesti iz [`TankGun.burst`](../core3d/physics/TankGun.js#L135-L155) u isti modul. Telo prima `random`, sat igre i `groundAt`, i ne koristi tajmere pregledača. Dodaj jedinični test jer je deo zajednički: pogodak u zid na putu, promašaj mete koja se pomerila i pad na tlo na zadatom dometu.
2. [ ] **Igračev top.** `TankGun` ispaljuje tu granatu. Punjenje određuje početnu brzinu, izračunatu tako da granata na ravnom tlu padne na napunjenom dometu, pa traka i nišan (`aimPoint`) pokazuju isto kao sada. `TankGunModel` crta granatu na njenom stvarnom položaju i u pravcu leta, umesto ravnomernog pomeranja od cevi do cilja; ožiljak na zidu ide sa stvarnog mesta udara. Ažuriraj [tankGun.test.js](../tests/unit/core3d/tankGun.test.js) i [tankGunModel.test.js](../tests/unit/core3d/tankGunModel.test.js).
3. [ ] **Neprijateljski tenk i top.** `EnemyTank` i `EnemyGun` ispaljuju istu granatu. Kocka zamenjuje ugaono rasipanje cevi: sadašnje `spread` po metru udaljenosti postaje ugao, pa šansa za pogodak na istom rastojanju ostaje približno ista, ali granata leti i zaklon je zaustavlja. Prepisana logika pucanja iz dve klase se briše. `EnemyTankModel` i `EnemyGunModel` prikazuju granatu u letu istim izgledom kao igračevu, a eksploziju na mestu udara kada granata stigne.
4. [ ] **Šteta oklopljenoj meti.** Oklopljena meta (tenk igrača, neprijateljski tenk) gubi zdravlje samo od direktnog pogotka, kao sada kod neprijatelja. Eksplozija u blizini ošteti samo nezaštićene mete (posada, pešadija). Igračeva eksplozija sada oštećuje i neprijateljski tenk do 4 m daleko; to prestaje. Tako granata od 37 mm stvarno deluje na oklop.
5. [ ] **Nivoi.** Pokreni sve testove nivoa [Kraljevo](../tests/unit/scenes/kraljevo/) i [Dalmacija](../tests/unit/scenes/dalmatia/), uz [enemyGun.test.js](../tests/unit/core/enemyGun.test.js) i [enemyGunModel.test.js](../tests/unit/core3d/enemyGunModel.test.js), i ažuriraj ih na novo ponašanje. Proveri igrivost: ako neprijatelji zbog zaklona pogađaju ređe, `spread` se podešava u istom prolazu.

Otvorena ideja, nije izabrana: oklop po strani pogotka (prednji, bočni, zadnji), po istorijskoj debljini oklopa iz izvora.

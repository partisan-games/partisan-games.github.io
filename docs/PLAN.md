# PLAN

Otvoreni poslovi projekta, bez istorije.

| # | ID | Posao | Status |
|---|---|---|---|
| 35 | [CEV-NISAN](#cev-nisan) | Svaka cev u igri se okreće, nišani, puca, pa tek onda pogodi ili promaši | 📋 TODO |

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

Urađena stavka se briše, a trajne odluke idu u matične dokumente. ID-jevi se ne koriste ponovo. [Podela znanja](DOCS.md#gde-pripada-znanje)

<a id="cev-nisan"></a>
## CEV-NISAN · Pogodak tek kad cev nišani

**Pravilo (vlasnik).** Svaka cev u igri se prvo okrene ka cilju i nanišani, zatim otvori vatru, i tek posle toga pogodi ili promaši. Pogodak se ne računa za cev koja gleda na drugu stranu. Idealno je da projektil zaista leti, kao [granata 3D topa](ARHITEKTURA.md), ali to zasad nije neophodno.

**Stanje.** Na Kozari ([groundFire](../scenes/kozara/groundFire.js)) kocka odlučuje o pogotku samo po razdaljini. Kupole oklopnog voza pucaju tek kad im je cev do 3° od aviona, a mitraljezi vozila samo u luku ispred sebe. Mitraljezi vozila se ne okreću vidljivo, a posade haubica pucaju na sve strane. Neprijateljski tenk u Kraljevu puca tek kad mu kupola leži na cilju, a top u Kraljevu i Dalmaciji tek kad se okrene ka njemu.

1. [x] Popis 3D cevi koje pucaju na igrača:

   | Nivo | Strelac | Okreće se | Pogodak zavisi od smera |
   |---|---|---|---|
   | Kozara | kupole voza, mitraljezi vozila, posade haubica ([groundFire](../scenes/kozara/groundFire.js)) | samo kupole voza | voz: cev do 3°; vozila: luk; haubice: ne |
   | Ratweek | kula, Flakvierling, oklopni automobil, puškar ([Tower](../core/gameplay/bodies/buildings/Tower.js#L42-L55), metak leti) | puškar samo u prikazu; topovi ne | ne |
   | Kraljevo | tenkovi ([EnemyTank](../core3d/actor/tank/EnemyTank.js)) | da | da |
   | Kraljevo, Dalmacija | topovi ([EnemyGun](../core3d/actor/artillery/EnemyGun.js)) | odmah, bez okretanja | ne |
   | Kraljevo | pešaci ([Firearm.aimAt](../core/gameplay/Firearm.js#L40-L45), zrak po smeru) | odmah, bez okretanja | da, ali bez čekanja na okret |
   | Oštrelj | puškari i mitraljezi ([FrontSoldier](../core/gameplay/bodies/soldiers/FrontSoldier.js#L63-L80), kocka) | samo u prikazu ([CoverSoldierModel](../core3d/actor/soldiers/CoverSoldierModel.js#L109-L139)) | ne |

   Avioni lovci ([Fighter](../core/gameplay/bodies/aircraft/Fighter.js#L96-L114)) već pucaju samo kad im je cilj u kupi ispred nosa, a bacači bombi nemaju cev.
2. [x] Zajednička provera „cev nanišanjena” ([barrelLaid](../core3d/physics/barrelLaid.js), [turnToward](../core/gameplay/angles.js); voz na Kozari i topovi u Kraljevu i Dalmaciji je već koriste): ugao između cevi i pravca ka cilju, za jednu ili više cevi jednog tela. Telo puca tek kad provera prođe. Model okreće kupolu i cev zajedničkim [turretAim](../core3d/actor/derived/turretAim.js), a pešak i mitraljezac se okreću telom ka cilju u granicama svog luka. Dodaj jedinični test, jer je deo zajednički.
3. [x] Prevedi igre na tu proveru jednu po jednu, uz testove nivoa: Kozara (voz po cevi; vozila i pešaci pucaju samo u luku kuda im stoje mitraljez i puška), Ratweek (oklopni auto i Flakvierling okreću cev ka avionu i pucaju tek nanišanjeni, po `ready` [kule](../core/gameplay/bodies/buildings/Tower.js) i `laid` iz [aimsAtTarget](../core3d/actor/derived/aimsAtTarget.js); kula bez vidljive cevi puca odmah), topovi Kraljeva i Dalmacije, a pešaci Kraljeva, Oštrelja i Drvara se okreću ka meti zajedničkim `swingTo` iz [Firearm](../core/gameplay/Firearm.js) i pucaju tek okrenuti.
4. [ ] Projektil koji leti, kao [granata 3D topa](ARHITEKTURA.md): ista provera nišana, a o pogotku odlučuje let.

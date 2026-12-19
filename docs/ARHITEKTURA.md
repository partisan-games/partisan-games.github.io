# Arhitektura

Odgovornosti, ugovori i bitna ograničenja zajedničkog 2D/3D engine-a. Otvoreni poslovi su u [planu](PLAN.md), provere u [TESTING](TESTING.md), a pravila arta i UI-ja u njihovim vodičima.

## Odgovornosti

| Deo | Odgovornost |
|---|---|
| [Runtime](../core/runtime/) | Sesija, satovi, opseg resursa i raspoređivanje simulacije. |
| [Data](../data/) | Enciklopedijski podaci u čistom JSON-u: stvarne mere, brzine, naoružanje, opisi i izvori vozila, aviona i oružja; polja su opisana u [STATISTIKE](STATISTIKE.md). |
| [Gameplay](../core/gameplay/) | Pravila aktera, zdravlja i oružja, nezavisna od DOM-a, slike i scene. |
| [Sudari](../core/collision/) | Geometrija i prvi dodir duž putanje. |
| [IO](../core/io/) | Ulaz, platno i viewport, zvuk i adapteri ka pregledaču. |
| [Osnova igre](../core/) | `Scene`, `Scene2D`, `Scene3D`, `World` i `GameLoop`: život scene, petlja i svet njenih objekata. `Scene3D` je ovde jer zavisi samo od Three.js i osnove; 3D akteri i modeli su u `core3d`, koji gradi na njoj. |
| [2D prikaz](../core/actor/) | Sprite objekti, animacije, efekti i prikaz tela na platnu. |
| [3D osnova](../core3d/) | Modeli, animacije, prikaz i fizički adapteri. |
| [UI](../ui/) | Meniji, komande i prikaz stanja igre. |
| [Scene](../scenes/) | Sastavljanje nivoa, ulaz, protivnici, bodovanje i uslovi ishoda; svaka igra u svom folderu, ulaz je njen `Main.js`, a koren drži ulaz početne strane [main.js](../scenes/main.js), [SceneManager](../scenes/SceneManager.js) i ono što dele sve igre (tekstovi, izbor kontrola). |
| [Katalog](../catalog/) | Vlasnikov pregled blokova biblioteke jedan po jedan ([KATALOG](KATALOG.md)); ulaz je [main.js](../catalog/main.js), priče su u `catalog/stories/`, panel u [panel.js](../catalog/panel.js). Uvozi zajednički kod, nikad igru. |
| [Stranice](../pages/) | Samostalne pomoćne stranice (enciklopedija, pozadine, tekstovi, UI): svaka je svoj HTML ulaz i čita zajednički kod i podatke, a [pregled UI-ja](../pages/ui.js) i startne ekrane igara; igre ih ne uvoze. |
| [Resursi](../assets/) | Slike, modeli i zvukovi, po vrsti; putanje daje `config.assets`, pravila izrade [ART](ART.md) i [OBRADA-3D](OBRADA-3D.md). |
| [Alati](../scripts/) | Komande iz `package.json`, priprema resursa za više modela i botovi igara (`scripts/bot/`); ne učitavaju se u igri. |
| [Testovi](../tests/) | Unit testovi po folderu koda koji proveravaju i smoke specifikacije ([TESTING](TESTING.md)). |

Smer zavisnosti od nižeg ka višem je `runtime` → `gameplay/collision` → `io` → `ui` → `core` → `core3d` → `scenes`; dozvoljene uvoze štiti [lint](../eslint.config.mjs). Igra ne uvozi drugu igru, a zajednički kod i katalog ne uvoze ni ne učitavaju igru; [pravilo](../scripts/eslint-game-boundaries.js) igru modula određuje po razrešenoj putanji, za uvoz, ponovni izvoz i `import()` sa putanjom poznatom pri lintovanju. Ono što dele dve igre ide u zajednički folder. Runtime ne uvozi listu igara. Čista pravila ne zavise od prikaza, a 2D osnova ne zavisi od 3D koda. Engine koristi zajedničku stranicu i jednu aktivnu igru; prenosivost na proizvoljan HTML nije cilj.

Opšta komponenta ostaje u zajedničkom kodu i kada ima samo jednog korisnika. U sceni ostaju pravila konkretne igre. Prednost imaju mali saradnici sa uskim zavisnostima i poznatim ugovorom; zajedničku apstrakciju ne uvoditi na osnovu prividne sličnosti.

Ponašanje koje treba različitim vrstama objekata, poput zdravlja tenku i zgradi ili oružja tenku i avionu, objekat dobija kao zaseban saradnik (`Health`, `Cooldown`), ne kroz zajedničkog pretka. Nasleđivanje važi kada podklasa deli osnovni ugovor roditelja: tela poput `Tank` i `Fighter` nasleđuju `Body`, a igra nasleđuje `Scene2D` ili `Scene3D`. Razlika samo u podacima nije podklasa: partizanski i nemački tenk su isto telo sa drugom vrstom (`tankKinds`). Ne izdvajati svaku malu metodu u klasu, već smislen posao sa jasnim podacima i pozivima.

## Gradivni blokovi

Akter čine telo, prikaz i upravljač koje sastavlja scena:

- **Telo** poseduje položaj, stanje, zdravlje, oružje i sudare. Zna šta ume; ne bira ulogu u nivou. Zavisnosti dobija kroz opcije, bez globalne scene, ulaza ili slike.
- **Prikaz** čita telo i poseduje sliku/model, animaciju, efekte i zvuk. Reaguje na stanje i brojače događaja; ne upisuje rezultate borbe u telo i ne traži pretplate na događaje tela.
- **Upravljač** bira komande igrača ili AI-ja preko javnog ugovora tela. Odluke o timu, metama, uzbuni, misiji i ishodu pripadaju sceni.
- **Scena** poseduje svet, projekciju, kameru, uređaje ulaza i UI. Daje akterima satove, mete i upite o okolini. Ne pravi paralelnu kopiju njihove logike.

Tela i prikazi organizuju se po vrsti aktera, upravljači zasebno; katalog aktera ne mora pratiti podelu klasa. Isti nezavisni akter može dobiti 2D i 3D prikaz. Novi akter ili oružje sme se u razvoju prvo probati u nivou, kao deo kreativnog procesa; zatim se pravi čista nezavisna komponenta i isproba u [katalogu](KATALOG.md), pa tek onda zvanično ulazi u nivo za objavljivanje. Smislena sposobnost dobija telo, prikaz i zvuk kada je zatraži igra ili odabrana ideja; ne dodavati neupotrebljene sposobnosti samo radi popunjavanja matrice.

Igra ne piše vrednosti, klipove, zvuke ni pravila aktera (vlasnik): bira ih iz zajedničkog koda i po potrebi zadaje imenovani izuzetak. Akter koji živi u jednoj igri, a nije vezan za nju, takođe je u zajedničkom kodu. Tako su zajedničke poze i rad golim rukama ([poses](../core3d/actor/characters/poses.js), dodaju se kroz `playing`), nišandžija tenka u bočnom pogledu ([TankGunner](../core/gameplay/controllers/TankGunner.js)) i saputnik koji prati vođu kroz lavirint ([Companion](../core/gameplay/controllers/Companion.js)), uz blokove opisane ispod.

Svaki model aktera, kao tenk, avion ili vozilo, ima svoje osobine: brzinu, oklop, vatrenu moć i zdravlje, birane tako da se razlika oseti u igri; domet je za sve ceo ekran. Novi model ne preuzima osobine drugog samo zato što deli telo. Izvor vrednosti su [statistike modela](STATISTIKE.md), a dogovorene vrednosti drži jedan zajednički [spisak](../core/gameplay/modelPerformance.js), isti za 2D i 3D prikaz modela.

Protivnici koji pamte i traže izgubljenu metu koriste zajednički [PursuitAI](../core/gameplay/controllers/PursuitAI.js), koji nivo izričito bira umesto osnovnog `CharacterAI`; upravljač ne uvozi scenu, modele ni prikaz, nego dobija mete, vid i navigaciju kroz opcije. Tako čuvaju logor u Crvenom krstu.

### Odluke pešadije

Za nove igre koje podržavaju ove komande scena povezuje telo sa [SoldierAI](../core/gameplay/controllers/SoldierAI.js). Scena daje kandidate, opažanje, čist hitac, dozvolu za otvaranje paljbe i dozvoljene namere. Upravljač pamti kopiju poslednje opažene tačke i bira nameru koja je moguća u datom trenutku. Izvršilac zadržava takt animacije, ispaljivanje, municiju i kretanje. Redovne odluke koriste razmak iz profila i simulaciono vreme, a gubitak kontakta ili signal za sklanjanje menja odluku u sledećem koraku.

Navigacija vraća prazan niz za direktan put, niz međutačaka za zaobilazak ili `null` kad put ne postoji. [CoverPlaces](../core/gameplay/controllers/CoverPlaces.js) rangira slobodne položaje i proverava rutu samo za ograničen broj kandidata. Vlasnik rezervacije je određeni vojnik ili njegov upravljač. Rezervacija se oslobađa pri napuštanju, rušenju zaklona i gašenju aktera.

- [Drvar](../scenes/drvar/ParatrooperAI.js) povezuje padobranca posle sletanja sa postojećom animacijom, zaklonima, rutama kroz `Streets` i ograničenjem paljbe. [SoldierGroup](../core/gameplay/controllers/SoldierGroup.js) dopušta napredovanje jednom spremnom članu u lokalnoj grupi, uz svež opaženi kontakt.
- [Kraljevo](../core/gameplay/controllers/Assault.js) koristi isti izbor mete i rezervacije. `Assault` izvršava postojeće napredovanje u smenama, prati pomeren zaklon i prima obaveštenje kad tenk ukloni zaklon.
- [Oštrelj](../scenes/ostrelj/Ambushes.js) koristi [FixedPostAI](../core/gameplay/controllers/FixedPostAI.js) od okidača zasede do njenog gašenja. [Jablanica](../scenes/jablanica/Defenders.js) rezerviše ispražnjena mesta za popunu, uz sopstvenu proveru prolaza i režim predaje. Stražari u Crvenom krstu dele izbor vidljive mete i njeno pamćenje, sa postojećim pravilima za korake, svetlo i uzbunu.

Pešadija koja napada utvrđene položaje koristi zajednički [Assault](../core/gameplay/controllers/Assault.js): nivo daje neprijateljske linije i zaklone, a borci napreduju skokovima od zaklona do zaklona, pa jurišaju na liniju koja oslabi. Tako napadaju ustanici u Kraljevu.

Zdravlje i šteta imaju jednu skalu za sve igre i katalog: telo uzima zdravlje i udeo metka svoje vrste cilja kroz `toughness` iz [durability](../core/gameplay/durability.js), a oružje štetu svoje vrste iz `hits` istog fajla. Igra ne zadaje svoje zdravlje ni štetu i nema olakšica; posebno pravilo igre, kao gubitak dela zdravlja, izražava se kao udeo, ne kao broj. Metak prolazi kroz oklop samo u udelu koji cilj navodi: tenk, bunker i oklopni voz ne primaju ništa, a laki oklop mali deo; puška dobija štetu po svom tipu kroz [firearmOf](../core/gameplay/Firearm.js), a metak je umanjuje kroz `bulletDamage`. To su brojevi igre, ne istorijske vrednosti. Eksplozivno zrno (raketa, granata od 20 mm) nanosi punu štetu i kroz oklop. Vojnik spreda i vozila koja gađaju posmatrača pogađaju samo deo zrna (`hitShare` u [FrontSoldier](../core/gameplay/bodies/soldiers/FrontSoldier.js)), jer je to preciznost, ne zdravlje.

**Eksplozija** ima jedno pravilo, [blast](../core/gameplay/blast.js), kao radijalna šteta u Unreal-u: od tačke, tela i oružja vraća koga pogađa i koliko, u tvrdom krugu ili sa opadanjem po kvadratu udaljenosti (`blastDamage`). Poluprečnik i šteta su podaci oružja u `hits` (granata 3 m u svim igrama); igra sa drugom merom (bomba u Trstu, Franji Kluzu i Visu, raketa u Ratweek-u, Neretva, Krupanj) zadaje je imenovanim izuzetkom `radius`, uz izbor ravni (`xz`, `xy`) i računa od sredine ili ivice tela. Igra bira samo tela i šta pogodak radi; Jablanica (žrtve kroz zidove), kutija tenka u Nemačkom napredovanju i [TankGun](../core3d/physics/TankGun.js) ostaju svoji, a Franjo Kluz uništava pogođene mete odmah, jer grupa ljudi štetu prenosi samo na jednog.

**Granata 3D topa** je jedna za igrača i neprijatelje ([FlyingShell](../core3d/physics/FlyingShell.js)): leti pod zemljinom težom i o pogotku odlučuje let, ne trenutak opaljenja; staje na prvom čvrstom telu, meti ili tlu na delu putanje jednog koraka, pa zaklon zadržava granatu, a meta koja se pomeri izbegne je. Igračev top ([TankGun](../core3d/physics/TankGun.js)) je ispaljuje brzinom kojom pada na tlo na napunjenom dometu, a neprijateljski tenk i top kroz `fireAt`, sporije od prave (`enemyShot`), da igrač vidi granatu i izmakne se, sa ugaonim rasipanjem cevi. Eksplozija ([shellBurst](../core3d/physics/shellBurst.js)) ne prolazi kroz oklop: tenk gubi zdravlje samo od direktnog pogotka (`armored`). Granata u letu izgleda isto kod svih topova ([ShellTracer](../core3d/actor/ShellTracer.js)). Jablanica ostaje svoja, sa telom u Ammo fizici.

**Nišanjenje.** Cev puca tek kad je okrenuta ka cilju: model proverava [barrelLaid](../core3d/physics/barrelLaid.js) (3°), a telo bez modela okreće se ka cilju za `turnToward` iz [angles](../core/gameplay/angles.js) brzinom kupole i puca tek kad je nanišanjeno. Kula puca tek kad je `ready()`, a Ratweek to vezuje za `laid()` iz [aimsAtTarget](../core3d/actor/derived/aimsAtTarget.js). Vojnik se okreće ka meti zajedničkim `swingTo` iz [Firearm](../core/gameplay/Firearm.js) (pola kruga u sekundi) i puca tek kad je okrenut unutar `laidWithin` iz [angles](../core/gameplay/angles.js). Na Kozari meci i granate lete ([rounds](../scenes/kozara/rounds.js)), pa o pogotku odlučuje let. Pešaci namerno nemaju metak koji leti (vlasnik): puščani metak pređe njihov domet za desetinku sekunde, a zaklon se proverava pogledom pre pucnja.

**Gaženje** vojnika vozilom ima jedno pravilo, [runOver](../core/gameplay/runOver.js): živ pešak bliži od `near` metara središtu vozila koje ide bar `speed` km/h umire; mera ide uz vrstu vozila (tenk 1,5 m pri svakoj brzini, oklopni automobil 2 m od 5 km/h), a druga mera igre je imenovani izuzetak.

**Zvuk motora** 3D vozila na fizici ima jedan deo, [EngineSound](../core3d/physics/EngineSound.js): jačina raste sa gasom od praznog hoda do punog, a uz ton (`gearedTone`) visina prati obrtaje kroz brzine; vozilo zadaje snimak i jačinu.

**Oružje 3D aviona** ([ww2Aircraft](../data/ww2Aircraft.json), [Spitfire](../core3d/actor/aircraft/Spitfire.js), [Messerschmitt](../core3d/actor/aircraft/Messerschmitt.js)): tačke pucanja su izmerene na modelu; gde model ima cev, uzeta su njena usta, a gde je nema, tačka je na mestu oružja na pravom avionu (poklopac motora, glavčina elise, napadna ivica krila, nos), pa je procenjena. Sva oružja pucaju zajedno, svako svojom brzinom, dok ne potroši svoju municiju. Šteta pogotka zavisi od vrste oružja (`type` u [weaponStatistics](../data/weaponStatistics.json)), preko [firearmOf](../core/gameplay/Firearm.js).

**Sudari vozila.** [Zajedničko pravilo sudara](../core/gameplay/VehicleCollisions.js) iz konstrukcije i mase izvodi rang vozila; rang i šteta su balans igre, ne istorijske činjenice. Šteta raste sa kvadratom relativne brzine i udelom mase protivnika, a laka prepreka prenosi manje štete. Teško vozilo pri udaru gazi znatno lakše neoklopljeno ili lako vozilo. Preživeli kontakti zaustavljaju vozila, uz jedan obračun štete do razdvajanja. Mrtve olupine nisu nove prepreke. Igra Trst koristi ovo pravilo na putu i zaustavlja kameru pred preživelim vozilom; ostale igre imaju zajedničke podatke, ali im pravilo kontakta nije automatski uključeno.

**Pešadijsko oružje u igri.** Sve igre pucaju po [weaponStatistics](../data/weaponStatistics.json) kroz [firearmOf](../core/gameplay/Firearm.js):

- **Razmak hitaca** je 60 / brzina paljbe: za pušku praktična, za automat i mitraljez ciklična u rafalu, a pauze između rafala su ponašanje vojnika.
- **Okvir** je broj metaka iz tabele; posle praznog okvira sledi punjenje bez animacije, a municija je neograničena.
- **Domet** je pravi, pomnožen razmerom igre, i lik sa oružjem ga dobija umesto svog. Za MG 34 i MG 42 izvor ne daje efikasan domet, pa igre uzimaju 1000 m, kao ZB vz.26 istog metka.
- **Preciznost.** Hitac računara promaši za mali slučajan ugao (`aimError`, po borbenim podacima o pogađanju na 30, 100 i 200 m); igrač nišani tačno.
- **Šteta** pogotka je broj igre.

Izuzetak su vojnici spreda, koji pucaju na igrača: pogađa ih samo udeo metaka `hitShare` ([FrontSoldier](../core/gameplay/bodies/soldiers/FrontSoldier.js)), manje izdaleka, a u 2D taj račun ima jedan upravljač, [ViewerFighter](../core/gameplay/controllers/ViewerFighter.js). Otpisani zadaju razmak hitaca puške i rafala kao broj igre ([frontEnemyKinds](../core/gameplay/frontEnemyKinds.js)).

U 2D postoji jedan vojnik, [SideSoldier](../core/gameplay/bodies/soldiers/SideSoldier.js) sa prikazom [SideSoldierSprite](../core/actor/soldiers/SideSoldierSprite.js), i bočno i spreda: pogled bira atlas, a igra spreda dodaje `ViewerFighter` i, gde se vojnik krije, [OpeningView](../core/actor/soldiers/OpeningView.js) (rov, zaklon, prozor), jer scenografija nije deo figure. Vojnik na položaju koji puca pravo ispred sebe dok traje opasnost, a inače miruje, ima upravljač [PostFighter](../core/gameplay/controllers/PostFighter.js); znak opasnosti daje igra.

Lik nosi svoje oružje kao ključ `firearm` uz `uniform` (2D atlas, 3D opis i izgled, izbor oružja u katalogu); gde crtež ili model nije jasan, dobija približno oružje svoje vojske i perioda (italijanski MP 40 i MG 42 kao MAB 38 i Breda 30; SS mitraljezac u Siege of Kraljevo i četnik sa šubarom 1941. nose MG-34), a partizani svako oružje dostupno u Jugoslaviji. Vreme punjenja nijedan izvor ne daje, pa je u igri isto za svako oružje.

Scenografija poput rova nije deo figure koju zaklanja. Oružje i stvarni delovi aktera jesu njegovi saradnici. Odvajanje koda ne dopunjava nedostajući crtež; ugovor pripreme je u [ART](ART.md).

Naslovna animacija je režija postojećih aktera, kao nivo igre: raspored, kamera, zaklon i trenuci radnji ostaju u sceni. Ne praviti zasebne kopije hoda, bacanja, leta bombe, uništenja ili požara za promo. Zajednički efekti crtaju na platnu igre, koje preview koristi samo dok nijedna igra nije otvorena, pa gotov kadar prenosi na svoje platno.

### Standardna stanja aktera

| Stanje | Ugovor |
|---|---|
| `idle` | Živ akter ne izvodi zadato kretanje ili napad. Ne zaustavlja automatski fiziku i inerciju. Avion u `idle` leti pravo, bez manevra, a elisa mu se okreće; u katalogu leti u mestu, a u `move` preleće scenu (vlasnik). |
| `move` | Izvodi kretanje svoje vrste: hod, vožnju, plovidbu ili let. |
| `attack` | Izvodi napad svoje vrste; kretanje može trajati istovremeno. |
| `still` | Samo avion: stoji na zemlji, elisa miruje i motor se ne čuje. |
| `land` | Samo avion: spušta se na zemlju i zaustavlja; posle toga ne poleće, ali može biti oboren. |
| `dead` | Nepovratno je borbeno onesposobljen; nova instanca ili izričit reset vraćaju život. |

Svi avioni imaju ista stanja i dugmad u katalogu: `idle`, `move`, `still`, `land`, `attack` (samo naoružani) i `dead`, sa zajedničkim delom u [planeStates](../core/gameplay/bodies/aircraft/planeStates.js); stanja kroz koja avion prolazi sam (`extend`, `flown`, `falling`) nemaju dugme.

Kretanje, stav i radnja oružja ostaju odvojeni podaci. `walk`, `run` i `drive` opisuju klip ili vrstu pokreta, a ne paralelna osnovna stanja.

- **Ista imena klipova** u 2D crtežu i 3D modelu: `idle`, `walk`, `run`, `drive`, `attack`, `special`, `hit` i `dead`, gde je `special` posebna radnja uloge, kao utovar ili znak rukom. Stav ili smer ide ispred osnovnog imena, u camelCase obliku: `crouchWalk`, `crouchAttack`, `aimWalk`, `raisedAttack`, `walkLeft`. Katalog na dugmadima prikazuje ova engleska imena, bez prevoda.
- **Čučanj.** Osnovna imena važe za stojeći stav; vojnik koji čuči ili kleči (`crouched`) dobija čučeći klip gde je nacrtan: `crouch` za mirovanje, `crouchWalk`, `crouchAttack`, `crouchHit`, `crouchDead`, a prelaz je `kneel` ili `standUp`, svaki unazad i za drugi smer.
- **Bez starih sinonima** (`move` za klip, `fire`, `death`, `pain`, `rest`) i imena sa crticom; jedino bljesak pucnja, kao efekat a ne stanje, ima klip `fire`.
- **Pozdrav.** Svi 3D vojnici imaju isti kostur, pa svi mogu da salutiraju (`salute`, [pozdrav](../core3d/actor/characters/salute.js)); katalog ga daje svakom, a igra ga učitava samo kad ga koristi.
- **Pokret u toku igre.** Pokret koji igra pušta tek kasnije učitava se kad zatreba, jednom za stranicu ([laterClips](../core3d/actor/characters/laterClips.js)); pucanj i čučanj dolaze sa modelom, jer telo od njih pravi svoje sposobnosti.
- **Potez traži trajanje.** Telo 3D lika izvodi potez (`attack(kind)`) samo ako zna njegovo trajanje, koje `clipLengths` meri iz opisa lika; potez bez trajanja tiho se odbija. Scena zato svoj gest daje liku u opisu kao `special`, ne naknadno telu.
- **Jedan potez u isto vreme.** Scena koja traži potez u tačnom trenutku, kao pozdrav vozu, odlaže ostale gestove tog lika iza njega.
- **Isti pokret, različito.** Kad više likova izvodi isti pokret, svako ga počinje u svom trenutku, svojim tempom i drži ga različito dugo, jer isti pokret u isto vreme deluje veštački (vlasnik); uzor je pozdrav vozu u [Oštrelju](../scenes/ostrelj/StationFilm.js) (`ostrelj.salute`). Petlje to rade same, a jednokratne pokrete (pozdrav, gest) scena pokreće u različitim trenucima.
- **Kraj napada.** Nišanjenje samo po sebi ne ispaljuje projektil. Završen napad vraća `move` ako se akter i dalje kreće, inače `idle`.

Oružje 3D lika:

- **Nosi sve što menja:** model sa hvatom, klipove, vatreno oružje i zvuk ([weaponModels](../core3d/actor/weaponModels.js)). Naoružan lik je uvek telo plus oružje ([armedWith](../core3d/actor/characters/armedWith.js)), u igri, Jablanici, Crvenom krstu i katalogu, koji pri promeni oružja pravi lika iznova.
- **Klipovi oružja prekrivaju lične.** Puška ne nosi svoje, pa ostaju pokreti lika; MP40 pozajmljuje pokrete puške, a pištolj nosi samo trk i pucanje.
- **Hvat po stavu.** Svaki stav iz Mixamo animacija ima svoj hvat (duga cev, mitraljez, pištolj, gole ruke, [clipHands](../core3d/actor/characters/clipHands.js), izmereno po položaju šaka), pa lik zadržava samo lične klipove koje oružje u rukama može da nosi. Mirnog čučnja sa mitraljezom nema: mitraljezac čuči u stavu puške (`Crouching Idle`), a mitraljez nosi samo čučeći rafal.
- **Bomba** nije oružje u rukama nego dodatna radnja `Toss Grenade` lika koji je nosi.

Smrt ima prvenstvo: jednom prekida nove napade, upravljanje i punjenje. Pad, potonuće, već ispaljeni projektili i završni efekti mogu se dovršiti; `dead` nije isto što i uklonjen objekat. Dodatne radnje, poput nišanjenja, punjenja i reakcije na pogodak, imaju sopstveno vreme i pravila prekida. Ponavljanje istog stanja ne restartuje njegov sat.

Pad 2D aviona u bočnom prikazu, i u preletima Ustanka, ima jedno pravilo, [wreck](../core/gameplay/bodies/aircraft/wreck.js); razlike u veličini i osloncu dolaze iz podataka, a tela ga ne kopiraju. Prikaz zadržava olupinu posle udara ([art](ART.md#oštećenja)); hladni `wreck` je miran, bez ponavljanja pada ili efekata.

Svaki akter izričito navodi podržana stanja. Nepodržana radnja odbija se bez lažne promene i animacije kada ne pripada ulozi, na primer napad nenaoružanog civila. Nedostajući kod ili art potrebne sposobnosti nije opravdanje za lažno proglašenu podršku. Podrška obuhvata stvarno ponašanje, odgovarajući prikaz i zvuk, gde ga radnja proizvodi.

Sva tela koriste ova imena direktno, bez prevodioca starih imena; novo telo ih preuzima od početka.

### Mere, projekcija i pogodak

- **Jedinice.** [Telo](../core/gameplay/bodies/Body.js) koristi metre, sekunde i radijane, osu Y nagore i položaj u središtu svog sudarnog okvira. Gravitaciju daje svet, a posebno ponašanje leta ili faktor gravitacije određuje dogovor igre.
- **Okret oko Y.** `rotation.y = r` u three.js polaže osu x modela duž (cos r, −sin r), ne (cos r, sin r): model postavljen niz pravac (dx, dz) dobija `r = atan2(-dz, dx)`. Zamenjen znak ostavlja tačno samo pravce duž ose x, pa se greška vidi tek u kosim nizovima (džakovi Rajlovca, ukoso na luk, sa testom spoja u [rajlovac.test.js](../tests/unit/scenes/rajlovac/rajlovac.test.js)).
- **Projekcija.** [Projekcija](../core/actor/projection.js) prevodi telo u bočni prikaz ili pogled odozgo; scena poseduje razmeru, a telo i prikaz je ne izvode iz veličine prozora. Prihvaćena odstupanja veličine crteža ne ispravljaju se usputnom promenom sudara.
- **Isto na svakom ekranu.** [2D scena](../core/Scene2D.js) kaže koji deo sveta uvek mora da se vidi (`view`) i manji deo za telefon niži od 500 px (`phoneView`), a [viewport](../core/io/canvas2d.js) ga uveća ili smanji da stane ceo i ostatak ekrana popuni svetom okolo. Razmaci, brzine, domet i bojište su u metrima i ne zavise od ekrana, a klik se preračunava u tačke sveta. Dodirni ekran dobija poruku da se okrene kad je uspravan, a `viewport` ga i tada meri kao položen, pa igra raspoređena pre okretanja staje na ekran posle njega.
- **Mere pri crtanju 2D.** `Scene2D` skalira kontekst i prosleđuje `Renderer2D.drawObjects` vidljivu širinu i visinu u jedinicama tog konteksta. Prikazov `render(ctx, camera)` dobija te logičke mere i pomeraj kamere, pa pozadine i odbacivanje van kadra pokrivaju isti svet kao tela; fizičke mere platna nisu zamena za njih. Samostalan `Renderer2D`, bez prosleđenih mera, zadržava crtanje u pikselima platna.

Modeli dele iste stvarne mere (`size` u [modelStatistics](../data/modelStatistics.json)) u nivou i katalogu: `length` je dužina trupa, `width` raspon krila. Prikaz odozgo i pogoci prate te ose, pa stvarne razlike u veličini menjaju vidljivi obris i sudarnu površinu, bez zasebnih kutija sudara. Neidentifikovani obojeni lovci koriste mere Bf 109 kao projektnu zamenu. Kutija pogotka tela bez sopstvenog `hitTime` ima `length` duž x i `width` duž z ([hits.js](../core/gameplay/bodies/projectiles/hits.js)), a `modelSize` 3D modela daje `length` duž z: telo napravljeno od modela koji leži duž z, kao most i voz Ratweek-a, zato zamenjuje te dve mere ([utils.js](../scenes/ratweek/utils.js)) ili ima svoj `hitTime`, kao avion igrača ([Warplane.js](../core/gameplay/bodies/aircraft/Warplane.js)); inače je kutija okrenuta za četvrt kruga. Neprijateljski lovac je kvadratan u osnovi, pa ga to ne pogađa, a parkirani avioni Rajlovca pogađaju se po stvarnom obrisu modela. Raketa ili bomba koja u jednom koraku stigne do tla eksplodira tek u sledećem ([Missile.js](../core/gameplay/bodies/projectiles/Missile.js), [FallingBomb.js](../core/gameplay/bodies/projectiles/FallingBomb.js)): pucanj pogađa tek kad pređe korak, pa bi rana eksplozija preskočila nisku metu kroz koju je taj korak prošao, kao vozila kolone Ratweek-a ([groundBurst.test.js](../tests/unit/core/groundBurst.test.js)).

Pogodak odlučuje telo/geometrija, ne nacrtani piksel ili mesh. Oblik mora pratiti orijentaciju, ogledanje i oslonac prikaza; fizika i crtež terena čitaju isti izvor podataka. Brzi projektil proverava ceo pomeraj i najraniji dodir, uključujući poluprečnik i zaklon. Nišan i projektil polaze iz položaja oružja, uz brzinu izvora i preticanje mete gde to model igre traži.

Kod 3D borbe telo koristi svetski položaj i upite scene za prepreke. Delovi modela imaju stvarnog vlasnika štete. Vozilo koje vodi Ammo zadržava fizički svet kao autoritet nad položajem; [adapter mete](../core3d/actor/characters/meshTarget.js) povezuje ga sa borbom, bez drugog vlasnika simulacije.

## Stanje, vreme i život objekta

[Sesija](../core/runtime/GameSession.js) razdvaja vreme borbe i vreme prikaza. Pauza čuva stanje i satove; posle ishoda završni efekti mogu trajati, a nova borba ne može. Spremno oružje nije samo po sebi dozvola za napad. Odloženi posao pripada sesiji ili životu objekta koji ga je pokrenuo, pa se ne prenosi na recikliranu instancu ili novu scenu.

[Svet](../core/World.js) poseduje ažuriranje aktera i saradnika; objekat koji je u svetu ne ažurira se još i ručno. Grafički roditelj, vlasnik simulacije i vlasnik gašenja mogu biti različiti. Jednokratni ulaz ne ponavlja se u više fizičkih podkoraka. Akumulator vremena i interpolacija imaju po jednog vlasnika; prikazani interpolirani položaj ne vraća se u autoritativno telo.

- **Leševi.** Pali vojnik koji ostaje na bojištu ne mora ostati živ model: [leševi](../core3d/actor/Corpses.js) zamrznu njegovu poslednju pozu i crtaju sve mrtve jednog parčeta terena zajedno, po materijalu, bez kostiju. Manji komadi terena zadržavaju odsecanje onoga što je van kadra.
- **Izlazak iz igre.** Akter čija je uloga završena izlazi iz sveta, iz prikaza i iz svakog spiska scene, inače spiskovi koje scena prolazi svakog kadra rastu kroz celu igru.
- **Faze kraja.** Borbena smrt, dodir tla, poleganje, prestanak blokiranja puta i konačno uklanjanje su različite faze. Trenje se računa prema terenu, a ne pomerenom ekranu. Završni oslonac i jednokratnost događaja važe i pri velikom vremenskom koraku.
- **Ponovna upotreba** objekta resetuje ceo život, bez starih pogodaka, efekata ili tajmera.

Efekat vezan za pokretni izvor razlikuje pomeraj izvora od sopstvene brzine čestica. Optimizacija i pool ne smeju promeniti putanje, broj, trajanje i redosled preživelih čestica. Rezultat se proverava pri mirovanju i kretanju izvora, bez prikrivanja greške deformacijom efekta.

Greška opcionog zvuka ili sporednog vizuelnog efekta ponaša se po `isDev` iz [konfiguracije](../config.js), koji je uključen na `localhost`-u i `127.0.0.1`:

- **Razvoj** (`isDev = true`): originalni sinhroni izuzetak ili odbijeni Promise propagira do uobičajenog prekida igre, sa očuvanim stekom; efekat se ne utišava i ne isključuje.
- **Produkcija** (`isDev = false`): [obrađivač](../core/runtime/optionalEffect.js) hvata grešku, ispisuje je kroz `console.warn` jednom po vlasniku i operaciji, pa tu operaciju isključuje za život tog objekta; ostalo nastavlja da radi. Ako zakaže cela audio sinhronizacija ili audio ažuriranje, isključuje se ta operacija za tu audio scenu. [IO adapter](../core/io/optionalEffect.js) povezuje konfiguraciju sa čistim runtime obrađivačem.
- **Šta je obuhvaćeno:** deklaracije, emitovanje i ažuriranje zvuka i efekti pogotka, koraka i plamena u 3D prikazu. Simulacija, ulaz, glavni renderer i obavezni resursi ostaju van ovog omotača u oba režima. Validacija koordinata i dalje prijavljuje nevažeće podatke, bez izmišljene zamenske pozicije.

## Učitavanje i resursi

- Scena je spremna kada su učitani i inicijalizovani resursi potrebni za početni prikaz i početak igranja, i kada je prvi stalni prikaz nacrtan. Greška obaveznog resursa ima jasan ishod, a zakasneli rezultat ugašene scene nema pristup novoj sceni.
- **Paralelno učitavanje.** Nezavisne zahteve pokrećemo zajedno. Ako model ima zaseban fajl tela i zasebnu animaciju, učitavamo ih paralelno i sastavljamo spreman model kada su oba dostupna. Zavisni korak, poput prilagođavanja animacije učitanom kosturu, čeka svoje ulaze. [Loader](../core3d/loaders.js) i [keš](../core3d/assets/models.js) dele taj posao.
- **Odloženo učitavanje.** Resurs koji prvi put treba u kasnijem delu igre pokrećemo tokom prethodne deonice, sa zalihom do prve upotrebe. Resurs za izbor korisnika učitavamo na zahtev kada izbor određuje sadržaj. Scena pre upotrebe proverava spremnost i pripadnost aktivnoj sesiji. Kašnjenje ili greška imaju definisan ishod i mogućnost ponovnog pokušaja kada je primenljiva. Prvi korisnik je avion u [Oštrelju](../scenes/ostrelj/Main.js): učitava se tokom vožnje do stanice za vodu i dolazi tek kad je učitan.
- **Provera učitavanja.** Proveravamo da prvi kadar ima potrebne resurse, da se kasniji resurs pojavi pri prvoj upotrebi i da Reset i izlazak tokom zahteva rade. U prethodnoj probi na sporoj vezi paralelno telo i animacije nisu skratili čekanje u Drvaru, Oštrelju ni Rajlovcu, pa ubrzanje traži manje bajtova pre Starta. [Alati za proveru](TESTING.md#komande)
- [Loader](../core3d/loaders.js) parsira FBX ili GLB fajl jednom za sve opise koji ga traže dok se parsira; svaki dobija svoje čvorove, kosti, geometriju i materijale, jer izgledi ih menjaju, a slike i klipovi se dele. Posle toga se sirov model ne čuva, pa kasniji zahtev parsira ponovo.
- [Keš modela](../core3d/assets/models.js) deli učitavanje i dopušta ponovni pokušaj posle greške. Otkazivanje jednog korisnika ne poništava resurs drugog. Dekodirana slika nije dokaz da je prvo crtanje jeftino; radni raster bira se prema veličini prikaza.
- **Ponovna partija.** „Play Again” u svakoj od 19 WW2 igara preko [SceneManager-a](../scenes/SceneManager.js) pravi novu sesiju i svet. Završena scena sme da preda pripremljene statične resurse samo istoj igri na prikazu iste veličine i gustine. Nova scena preuzima vlasništvo nad njima. Otkazani prenos oslobađa neprihvaćene resurse. Plaćena igra naplaćuje žeton na Startu. [Mobilni pregledački test](../tests/smoke/play-again.spec.js) prolazi kroz oba ulaska u svaku igru.
  - [2D igre](../core/Scene2D.js) prenose učitane slike, Ustanak i nacrtanu pozadinu Grahova, a Trst i pripremljene slojeve puta, oblaka i scenografije. Slika ima stalnu adresu, a svaki novi objekat dobija sopstvenu inicijalizaciju i stanje.
  - [3D igre](../core/Scene3D.js) izdvajaju statičnu grafiku ili podatke terena. Kraljevo, Jablanica i Dalmatija iz prenete grafike ili reljefa prave kolizije u novom Ammo svetu. Nasumične postavke Crvenog Krsta, Bihaća i Ratweeka generišu se za novu partiju. Oštrelj otvara Start na mestu gde se inače završava stanični film.
- **Zaboravljanje posle smene igre.** [SceneManager](../scenes/SceneManager.js) javlja [deljenim keševima](../core/sharedCaches.js) da se igra otvara i da je posle `init` zatražila sve: keš modela tada zaboravlja modele koje nova igra nije tražila, a zvučni pogon pri otvaranju zaboravlja dekodirane zvuke koje ni igra koju napuštamo nije tražila, jer igra zvuke traži tek kad ih pusti. Model zato igra uvek traži u svom `init` ili pre upotrebe, nikad ne računa da ga je učitala druga igra.
- [Delovi po potrebi](../core3d/assets/piecesOnDemand.js): nivo razloži okolinu na delove i sve slučajne izbore donese pri rasporedu, pa pre Starta gradi delove u dometu, a posle ostale, najbliže igraču prvo; posle kraja igre ništa se ne dodaje. Prvi korisnik je [Kraljevo](../scenes/kraljevo/Main.js).
- Igra učitava samo animacije koje koristi. Osnovni opis lika (`animDict`) ima samo radnje koje lik uvek ima; dodatna radnja, kao bacanje bombe (`throw`), dobija zaseban opis modela (`grenadier` u [Partisan](../core3d/actor/derived/ww2/Partisan.js) i [GermanSoldier](../core3d/actor/derived/ww2/GermanSoldier.js)). Igra ili priča kataloga traži taj opis samo za lika koji tu radnju i izvodi. Lik kog vodi računar dobija samo radnje koje mu igra daje ([withClips](../core3d/actor/characters/withClips.js)); pun opis ostaje katalogu i liku igrača.
- [Optimizacija geometrije](../core3d/assets/optimizeGeometry.js) pravi keširanu kopiju koja grupiše neprozirne trouglove po materijalu; ne menja temena, kosti, izvorni model ili providni redosled. Poziva se posle pripreme izgleda, jer izgledi računaju na redosled tačaka izvornog modela.
- Svaki slušalac, tajmer, zvuk, GPU i native resurs ima vlasnika i završnu operaciju. Uklanjanje iz prikaza nije oslobađanje resursa. Klon koji menja deljeni materijal ili geometriju prvo ih izoluje, a zajednički podatak ne oslobađa dok ga drugi koriste. Three.js r160 u senkama pamti teksturu poslednjeg objekta koji baca senku i šalje je ponovo u sledećoj 3D igri; zato je tekstura takvog objekta zajednička za sve ulaske u igru (kao beton tvrđave u Jablanici), a tekstura koju shader dobija kroz `onBeforeCompile` stoji i u `material.uniforms`, da je završetak igre oslobodi. Three.js r180 šalje geometriju grafičkoj kartici najviše jednom po broju kadra, a broj kadra povećava posle glavnog prolaza i pre senki; geometrija koja je bacala senku i oslobođena je na kraju igre zato se u prvom kadru sledeće igre ne pošalje ponovo, i model se crta bez temena (avion posle olupine i Reseta u katalogu). [Scene3D](../core/Scene3D.js) `end()` zato posle oslobađanja povećava `info.render.frame`. Three.js od izmene [#35099](https://github.com/mrdoob/three.js/pull/35099) (r188dev) broji kadar pre glavnog prolaza, pa se ta linija uklanja pri nadogradnji na tu verziju.
- Runtime objekte i njihove vlasnike ne stavljati u podatke prototipa koji se kopiraju JSON serijalizacijom. Grafičko roditeljstvo ne dokazuje ni vlasništvo nad memorijom ni redosled ažuriranja.
- Gašenje nezavisnih vlasnika mora se dovršiti i kada jedan prijavi grešku: greška jednog resursa ne sme preskočiti ostale ([runCleanups](../core/runtime/runCleanups.js)); [regresione provere](../tests/unit/core/cleanup.test.js) namerno izazivaju kvar u svakoj od ovih granica.
- [NativeAllocations](../core3d/physics/NativeAllocations.js) poseduje samo nove Ammo objekte sa podržanim destruktorom; reference iz gettera su pozajmljene. Pre oslobađanja odvojiti telo od sveta. Lokalni build nema `_free` ni podržan destruktor za `btVehicleTuning`. Visine terena zato ostaju u Ammo heapu do kraja stranice, a teren sa istim visinama, kao pri ponovnom ulasku u igru, koristi postojeću kopiju umesto nove.
- Teren od kvadrata visina (heightfield) je tanka površina, bez debljine. Pokretno telo postavljeno tako da se preklapa sa drugim telom Ammo istiskuje i naniže, kroz teren, pa ono pada bez kraja; zato se predmeti razbacani oko većeg postavljaju izvan njegovog obima, kao smeće oko olupina u [Dalmaciji](../scenes/dalmatia/warTraces.js). Sva tela sa masom dobijaju stanje 4 (nikad ne spavaju), koje `setActivationState` ne menja; telo koje sme da miruje dobija `forceActivationState(1)` ([resting.js](../scenes/dalmatia/resting.js)).

## Zvuk

[AudioEngine](../core/io/audio/AudioEngine.js) poseduje aplikacioni audio kontekst i deljeno učitavanje; [SceneAudio](../core/io/audio/SceneAudio.js) vezuje izvore za sesiju. Objekat koji izvodi radnju poseduje njenu deklaraciju zvuka. Import i konstrukcija ne otvaraju kontekst: otključavanje zahteva stvarni korisnički gest, uz mogućnost ponovnog pokušaja.

- Glavna jačina iz zajedničkih podešavanja primenjuje se jednom na izlazu. Profil i snimak imaju jedno mesto; audio osnova nema grananja po imenu igre i ne troši gameplay generator slučajnosti.
- Minimum čujnosti pucnjave u 2D kadru i širina panorame podešavaju se profilom, zajednički za sve igre; ne pojačavati pojedinačni bunker ili nivo. Ambijentalni izvori zadržavaju svoj tiši minimum. Zajednički `playGunfire` u [gunSounds](../core/actor/gunSounds.js) pokreće jedan snimljeni rafal za grupu hitaca, uključujući preskočen prvi kadar grupe; animacija cevi i projektili i dalje prate svaki metak.
- Kratak zvuk je samostalan događaj sa tačkom opaljenja; petlja čuva jednu nameru i fazu kroz pauzu. Gašenje emitera oslobađa njegovu petlju, dok započeti pucanj pripada sesiji do završetka. Pre početka i posle ishoda sviraju samo izričito dozvoljeni izvori.
- Kašnjenje učitavanja i pun budžet ne prave red starih pucnjeva. Nečujna petlja može biti virtuelna i nastaviti bez restarta. [Budžet](../core/io/audio/VoiceBudget.js) važi za sve izvore, uključujući one koji se gase; novi glas ne sme prekoračiti plafon tokom preklapanja.
- Prostorni slušalac je stvarni igrač, ne kamera ili centar ekrana. [Koordinatni adapter](../core/io/audio/AudioCoordinates.js) koristi eksplicitnu razmeru i isti svetski okvir za slušaoca i izvor; 3D položaji uključuju roditeljske transformacije. Nevažeći položaj je greška, bez izmišljene zamene.
- Čujnost i [Dopler](../core/io/audio/Doppler.js) koriste stvarnu geometriju, ne zaglađen položaj. Oblast se čuje od najbliže tačke, uključujući nultu udaljenost unutar nje; izlazak izvora iz kadra sam po sebi ne gasi zvuk. Zaglađuje se izlaz; pauza čuva vreme prelaza, a teleport i promena identiteta resetuju istoriju. Jedna prostorna obrada ne sme dva puta oslabiti udaljenost. Govor, muzika i UI čuvaju osnovni ton.
- Više vlasnika iste fizičke ambijentalne oblasti može deliti jednu petlju; uklanjanje jednog ne prekida ostale. Ne spajati odvojene oblasti preko praznine. Optimizacija izlaza ne preskače tačan položaj ili važne promene.

Snimak pucnja ima jedan izvor, [gunSounds](../core/actor/gunSounds.js), po vrsti oružja iz `weaponStatistics`: puška i pištolj tuđi pucanj i igračev hitac, automatsko oružje rafal od pet pucnja, top, avionski top i plamenobacač svoj; 2D art, 3D oružje i igre ga čitaju odatle (`gunSound(firearm)`), a ne pišu ime fajla.

Numeričke domete, pragove, miks i limite održavaju [profili](../core/io/audio/audioProfiles.js) i kod, a poreklo snimaka [SOURCES](../assets/sounds/SOURCES.md). Rad na sporim uređajima je obavezan zahtev. Popravke zvuka rade se na vlasnikov zahtev. Prolaz unit testa ne dokazuje konačni miks. Zaklanjanje zvuka zidovima, odjeci i opšte kašnjenje zasebne su opcione mogućnosti, ne zahtevi izvedeni iz slike pozadine.

## UI i ulaz

Vlasništvo nad DOM-om, fokus, granice ulaza, menije, naplatu i odobravanje novih elemenata održava [UI vodič](UI.md). Blokirajući prozor čuva prirodnu aktivaciju HTML kontrola i sprečava gameplay ulaz, uključujući kontrole koje deluju neposredno iz događaja. Otpuštanje i reset tastera ne zavise od trenutne mete događaja; početak i nastavak vraćaju fokus platnu bez dodatnog klika.

Informativna poruka ne zaustavlja komande ni tok poteza. Dekorativna scena ne preuzima fokus i nema izmišljenog prostornog igrača.

## Obrasci pri nadogradnji

- Najpre utvrditi vlasnika odgovornosti i sve korisnike. Zajednička promena čuva ponašanje drugih potrošača; scena ne zaobilazi ugovor pristupom privatnim poljima i paralelnim kopijama logike. Kada novi blok zameni stari, ukloniti stari tek po prelasku poslednjeg korisnika i cele njihove sudarne grupe.
- Svet, kamera i ekran su odvojene koordinate. Vidljivost delova prati istu kameru kao telo, lokalno podešavanje deljenog renderera vraća se i posle greške, a proceduralni teren zavisi od svetske koordinate.
- Uvodni prozor 3D igre crta se pre prvog koraka igre ([Scene.introduce](../core/Scene.js)), pa iza njega stoji kamera kakvu je igra ostavila posle `init`. Kamera praćenja zato stoji na svom mestu odmah pri stvaranju, i posle izmene visine, odstojanja ili pogleda (`alignCamera`). Igra koja igrača pravi tek posle izbora postavlja kameru uvoda sa [placeChase](../core3d/actor/ChaseCamera.js), istim podešavanjima i početnim položajem kao igračeva kamera, za prvi izbor; ručno postavljena kamera uvoda nije dozvoljena (vlasnik).
- Uvodni prozor zamenjuje znak učitavanja gde god može (vlasnik): igra sa uvodnim prozorom ga pokazuje odmah, dok `init` još radi, da igrač čita izveštaj i bira ([SceneManager](../scenes/SceneManager.js)). Svet se iza prozora nacrta kad se učita; pre toga samo `firstView`, obećanje koje `init` može dati na početku (u Kraljevu nebo, svetlo, magla i tlo doline iz kamere prvog tenka). Start čeka `loaded`. Uvodni prozor i klikovi na njemu zato ne smeju da zavise od onoga što pravi `init`. Izuzeci vraćaju `choiceWhileLoading` false: igra čiji uvod pušta učitan svet, kao stanični film Oštrelja; sledeća misija plaćene igre nema prozor, pa zadržava znak učitavanja.
- Kamera koja prati telo okrenuto njegovom rotacijom (vozilo koje se prevrne, avion koji pada) ne sme pod tlo: posle praćenja se spušta najniže na nekoliko metara iznad terena ispod sebe, kao [UprightCamera](../scenes/dalmatia/UprightCamera.js) Dalmacije i `followPlane` Ratweek-a ([ratweekCamera.test.js](../tests/unit/scenes/ratweek/ratweekCamera.test.js)). Nova igra sa kamerom iza tela dobija isto pravilo odmah.
- Redosled crtanja je izričit za telo, delove i efekte. Deo iza roditelja ne dobija automatski dubinu iza svih drugih objekata; efekat se ne crta dvaput zbog grafičkog roditeljstva.
- Preimenovanje identifikatora radi parser uz proveru dinamičkih stringova i svih potrošača. Dodavanje polja zajedničkoj osnovi zahteva proveru kolizija imena u izvedenim klasama. Getter nije obična vrednost koju `Object.assign` može preneti kao descriptor.
- Nova izvedena vrednost važi tek kad je čitaju svi potrošači. Pre tvrdnje da pravilo važi svuda, pretražiti čitaoce starog polja (`.reach`, opcije scena, opise tela) i svakog preusmeriti ili ukloniti.
- Delovi koje kod kasnije traži, kao vagoni ili top, čuvaju se po referenci kad nastanu, a ne traže se po mestu u `children`: dim ili posada dodati u istu grupu pomeraju redosled.
- Kod koji se ponovi na drugom mestu odmah postaje zajednički blok (DRY), a ne tek kad se pojavi treći put; ne spajaju se delovi koji dele samo zamisao, a ne oblik.
- Optimizacija uklanja konkretan suvišan rad, kao što su ponovljena crtanja, odvojeni delovi istog materijala i ponovljeno učitavanje. Proveravamo rad koda, ponašanje igre i izgled. [Pravilo optimizacije](OPTIMIZACIJA.md#ciljevi)
- Teško rešenje (proračun u radu, nov modul, trošak po kadru) za mali vidljiv dobitak se ne gradi: prvo se predlaže jednostavno, uz cenu i dobitak u jednoj rečenici.
- Teren se gradi od postojećeg: [visinske mape](../core3d/terrain/heightmap.js) iz `assets/images/heightmaps` (`yu-crop.png` je stvaran reljef Jugoslavije, na njemu je Oštrelj), brda `createHillyTerrain` iz [ground](../core3d/ground.js) i grana `fantasy-backup` (u njoj `scenes/rpg-fantasy`, kog na `main` nema), sa 3D likovima na brdovitom terenu sa drvećem.
- Parametar balansa i svetska mera imaju jednog vlasnika: šteta, preciznost i brzina reakcije neprijatelja i zdravlje igrača stoje u imenovanom objektu mera bloka ili igre, ne kao broj usred koda, da bi se podešavali na jednom mestu. Igre nemaju izbor nivoa težine (vlasnik). Refaktor ne menja redosled slučajnih izbora niti usput podešava fiziku i AI. Ako dizajn propisuje broj pogodaka, ne zameniti ga nasumičnom štetom; ishod formacije zavisi od članova, ne od nestanka sa ekrana.
- Proveravati stvarni događaj, prelaze, granična vremena, različite korake, pauzu, reset i nezavisne instance. Za animacije proveriti kojoj akciji pripada završni događaj i primeniti početnu pozu pre crtanja.
- Klip kraći od prelaza između klipova ne stigne do svoje poze ako se svaki put pokreće kroz prelaz. Zato [model lika](../core3d/actor/characters/CharacterModel.js) udarac iste vrste, počet čim je prethodni završen, nastavlja kao petlju bez vraćanja u mirnu pozu. Novi kratak klip proveriti pri držanom napadu.
- Puška ili mitraljez u rukama 3D lika nema podešavanje po liku: [model oružja](../core3d/actor/weaponModels.js) nosi pravu dužinu i tri tačke izmerene na svojoj geometriji (hvat, prednji deo, usta cevi), a šake ga hvataju po njima. Ne dodavati ručni pomak u šaci po liku (pogrešan je u osama šake i ne prenosi se na druge likove) ni automatsko odmicanje oružja od kože (odmiče ga od dlana i koči igru, a ne popravlja izgled).
- Podrazumevana brzina kupole i cevi u [turretAim](../core3d/actor/derived/turretAim.js) je zajednička za sve igre (vlasnik): ne menja se zbog jedne igre. Igra koja hoće stvarnu brzinu jednog topa daje je tom topu kao `turretAim(turret, gun, { turn, rise })`, uz izvor, kao [voz Kozare](../scenes/kozara/targets.js).
- [SceneManager](../scenes/SceneManager.js) pravi scenu kao `new SceneClass({ manager })`, pa izvedena scena ne prima svoje podatke kroz konstruktor; razlike nose polja klase.
- Scena koja pomera svet ka igraču, kao [Ratweek](../scenes/ratweek/Main.js), pomera tela i teren pre `super.update`. [Svet](../core/World.js) u njemu postavlja modele po telima, pa bi pomeranje posle toga ostavilo svaki model korak iza tla.
- Toon scena ([OutlineEffect](../core/Scene3D.js)) crta obris cele geometrije i ne poznaje alfa izrez, pa bi svaki list bio crna ploča. Materijali sa izrezom, kao lišće [drveća](../core3d/actor/nature/Tree.js), dobijaju `userData.outlineParameters = { visible: false }`.

## Katalog za isprobavanje

[Katalog](KATALOG.md) je vlasnikov katalog aktera: tip, model i uloga određuju stavku nezavisno od zajedničkog koda. Katalog je temelj igara: svaka radnja i svako stanje koje akter ima u bilo kom nivou, kao čučanj, skok, pad ili predaja, mora postojati u njegovoj priči; kad se dve priče spajaju, ono što je imala samo uklonjena dodaje se onoj koja ostaje. Blok mora moći sam na pozornicu sa svojim zavisnostima i relevantnim radnjama. Zajednička biblioteka može čuvati upotrebljive aktere i module koje nijedna trenutna igra ne koristi.

Izgled 3D lika ima jedan izvor, [knjigu izgleda](../core3d/actor/looks/lookBook.js): po liku varijacije (prva je podrazumevana) i izbori nezavisni od njih, kao lice, oznake ili oprema. Katalog i igre oblače lik samo kroz nju, pa varijacija ili izbor obrisan iz knjige pada na podrazumevani, a ne nestaje tiho. Opis u modulu lika daje telo bez odeće ([test](../tests/unit/core3d/defaultLooks.test.js)); izuzetak su figure partizanki i Pop Vlada, čija odeća u opisu nosi i opremu. Igra ne oblači gol model, ne sastavlja izgled mimo knjige i ne stavlja odeću jednog modela na drugi; ESLint zabranjuje igrama uvoz golih partizanskih modela i putanju do modela lika (`character/…`), a [test](../tests/unit/core3d/catalogLookBook.test.js) da katalog prikazuje varijacije svakog lika knjige. Gol model sme da se uvozi samo radi animacija.

Kadar 3D priče obuhvata i nevidljive delove modela: efekat od čestica ([Particles](../core3d/Particles.js)) po podrazumevanim vrednostima rasipa tačke daleko, pa se njegove tačke postavljaju na mesto efekta već pri stvaranju, inače kamera stane daleko.

Blok ima ciljane provere sa stvarnim saradnicima, a zamenjuje se samo skupo ili nedostupno ([pravilo](TESTING.md#pravi-delovi-umesto-lažnih)); scena proverava sastavljanje i svoja pravila. Dokaz birati prema ugovoru: unit test ne potvrđuje vizuelni osećaj, native memoriju ni konačne performanse. Komande i granice provera su u [TESTING](TESTING.md).

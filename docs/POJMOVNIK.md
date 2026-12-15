# Pojmovnik

Vlasnikovi nazivi koji se koriste u razgovoru, a nisu očigledni iz koda.

| Naziv | U kodu | Gde |
|---|---|---|
| **IGRE** | | |
| Čamac, Assault on Šolta | igra `solta`, adresa `#solta` | [Igre](../scenes/solta/README.md#assault-on-šolta-čamac) |
| Lokomotiva, Partisan Railway | igra `ostrelj`, po vagonima Vrhovnog štaba kod Oštrelja 1942, adresa `#ostrelj` | [Igre](../scenes/ostrelj/README.md#partisan-railway) |
| Naslovna animacija, The Germans Advance, nemačko napredovanje | [scenes/german-advance](../scenes/german-advance/), bez adrese | [Arhitektura](ARHITEKTURA.md#gradivni-blokovi) |
| Otpisani, Liberation of Belgrade | igra `belgrade`, adresa `#belgrade` | [Igre](../scenes/belgrade/README.md#liberation-of-belgrade-otpisani) |
| Ratweek, Operation Ratweek | igra `ratweek`; „Warplane” je samo zajedničko telo bombardera i njegove komande (`Warplane.js`, `WarplaneKeys`), ne nivo | [Igre](../scenes/ratweek/README.md#operation-ratweek) |
| Tenkići, Sremski front, Syrmian Front | igra `syrmian-front`, adresa `#syrmian-front` | [Igre](../scenes/syrmian-front/README.md#syrmian-front-tenkići) |
| Ustanak, Uprising in Montenegro | igra `uprising`, adresa `#uprising` | [Igre](../scenes/uprising/README.md#uprising-in-montenegro) |
| Za Trst, Trieste Operation | igra `trieste`, adresa `#trieste` | [Igre](../scenes/trieste/README.md#trieste-operation-za-trst) |
| **OSNOVA I KOD** | | |
| Akter | Igrač ili neprijatelj: vojnik, vozilo, avion ili oruđe; svakog neprijatelja igrač može preuzeti, pa nema suštinske razlike. Čine ga fizičko telo, prikaz i upravljač | [Gradivni blokovi](ARHITEKTURA.md#gradivni-blokovi) |
| Atom, gradivni blok | Samostalan deo od kog sastavljamo igre; nije naziv klase | [Gradivni blokovi](ARHITEKTURA.md#gradivni-blokovi) |
| Fizičko telo, prikaz, upravljač | Fizičko telo, kraće telo, je [Body](../core/gameplay/bodies/Body.js); prikaz je render, slika aktera na ekranu: sprite u 2D, prikaz modela u 3D; kontroler iz `core/gameplay/controllers/`; „tela poginulih” su leševi, ne fizička tela | [Gradivni blokovi](ARHITEKTURA.md#gradivni-blokovi) |
| Lik, karakter | Humanoidni lik, igrač ili neprijatelj; telo 3D lika je [Character](../core/gameplay/bodies/characters/Character.js), a 2D vojnici imaju svoja tela | [Gradivni blokovi](ARHITEKTURA.md#gradivni-blokovi) |
| Opcioni efekat | [optionalEffect](../core/runtime/optionalEffect.js): sporedan zvuk ili efekat koji se u produkciji gasi pri grešci, a uz `isDev` ruši igru | [Život objekta](ARHITEKTURA.md#stanje-vreme-i-život-objekta) |
| Predmet | Svaki objekat igre: akteri, ali i zgrade i ostala scenografija | [Gradivni blokovi](ARHITEKTURA.md#gradivni-blokovi) |
| Saradnik | Zaseban deo tela za ponašanje koje dele različite vrste, kao [Health](../core/gameplay/Health.js) i `Cooldown`, umesto zajedničkog pretka | [Odgovornosti](ARHITEKTURA.md#odgovornosti) |
| Scena | Okruženje za predmete igre; „trenutna scena” je ono što vidimo, a scena uopšte je klasa [Scene](../core/Scene.js) | [Gradivni blokovi](ARHITEKTURA.md#gradivni-blokovi) |
| Sesija; vreme borbe i vreme prikaza | [GameSession](../core/runtime/GameSession.js): `session.gameplay` staje na ishodu, `session.presentation` teče dalje | [Život objekta](ARHITEKTURA.md#stanje-vreme-i-život-objekta) |
| Stavka, podstavka | Stavka je ceo posao [PLAN-a](PLAN.md) sa svojim ID-jem i svim podstavkama, pa se zatvara tek kad su urađene sve; podstavka je jedan njen red | [PLAN](PLAN.md) |
| Verify, smoke, probe | `npm run verify`, `npm run smoke`, `npm run probe` | [TESTING](TESTING.md#komande) |
| Vrsta aktera | Podaci istog tela, kao `tankKinds`: partizanski i nemački tenk su isto telo druge vrste | [Odgovornosti](ARHITEKTURA.md#odgovornosti) |
| **IGRANJE** | | |
| Nivo; etapa, misija, runda | „Nivo” u razgovoru je cela igra; etapa, misija i runda su isto, deo unutar nje, a meč je niz rundi do pobede u dvoboju; kad razlika utiče na posao, razjasniti je | [IGRE](IGRE.md) |
| Poraz posle pogibije | `lose` u [Scene](../core/Scene.js): igra teče još malo da se vidi olupina, pa ekran poraza | sve igre |
| Saborac | Borac na strani igrača kog vodi računar; u kodu `comrades` | Kraljevo, Crveni krst, Jablanica, Drvar, Lokomotiva |
| Statistike modela, balans | Stvarni podaci u [modelStatistics](../data/modelStatistics.json), vrednosti igre u [modelPerformance](../core/gameplay/modelPerformance.js) | [STATISTIKE](STATISTIKE.md) |
| Sudar vozila, gaženje | [VehicleCollisions](../core/gameplay/VehicleCollisions.js): vozilo višeg ranga, po konstrukciji i masi, pregazi znatno slabije, a slična oba zastanu i trpe štetu | [Mašine](STATISTIKE.md#mašine) |
| Talas | Nailazak neprijatelja unutar etape | Drvar, Za Trst, Vis, Lokomotiva |
| Zdravlje i šteta | Jedna skala za sve igre: `toughness` i `hits` u [durability](../core/gameplay/durability.js) | [ARHITEKTURA](ARHITEKTURA.md#gradivni-blokovi) |
| **STANJA** | | |
| Osnovna stanja | `idle`, `move`, `attack`, `dead` | [Standardna stanja](ARHITEKTURA.md#standardna-stanja-aktera) |
| Pad | `falling` obuhvata pad i poleganje; posle njega telo ostaje na tlu, što nije uklanjanje objekta | [Život objekta](ARHITEKTURA.md#stanje-vreme-i-život-objekta) |
| Pogođen, uništen, olupina | Faze uništenja: trajni trag prvog pogotka; uništen je stanje `dead`, dok vozilo još gori; olupina je stanje `wreck`, ostavljeno i uništeno vozilo bez vatre | [Faze uništenja](KATALOG.md#obavezne-faze-unistenja) |
| Posebna radnja | Stanje i klip `special`: radnja uloge, kao utovar ili znak rukom | [Standardna stanja](ARHITEKTURA.md#standardna-stanja-aktera) |
| Stav: čučanj, klečanje | `crouched`; klip stava nosi ime stava ispred osnovnog (`crouchWalk`, `crouchAttack`), a prelazi su `kneel` i `standUp` | [Standardna stanja](ARHITEKTURA.md#standardna-stanja-aktera) |
| **ART I EFEKTI** | | |
| Atlas, sprite tabla | Slika sa mrežom poza; jedno polje je kadar animacije | [ART](ART.md#2d-akteri) |
| Bljesak pucnja, efekat pucanja | 2D [MuzzleFlash](../core/actor/effects/MuzzleFlash.js), 3D [BarrelFlash](../core3d/actor/BarrelFlash.js) | [ART](ART.md#3d) |
| Dorada 3D lika | Prepravka preuzetog rigovanog modela i njegove teksture skriptom, i pokreti koje Mixamo nema, napravljeni od postojećih | [OBRADA-3D](LIKOVI-3D.md#rigovani-likovi) |
| Feldgrau | „Poljska siva”: sivozelena boja nemačkih uniformi 1907–1945; u projektu RAL 6006, standardni feldgrau Wehrmachta od 1935, zadat u [uniform_colors.py](../scripts/uniform_colors.py) | [Boje nemačkih uniformi](references/ww2-yu/nemacke-uniforme/istrazivanje.md#boje-i-maskirne-šare) |
| Game-ready | Konačni pripremljeni art u [game-ready](../assets/images/game-ready/), koji igra i katalog učitavaju | [ART](ART.md#izvori-i-priprema) |
| Grigioverde | Sivozelena boja italijanske poljske uniforme u Evropi; u projektu modelarska procena „Olive Grey” FS 34096, zadata u [uniform_colors.py](../scripts/uniform_colors.py), jer italijanska vojska nije imala kartu boja | [Italijanske uniforme](references/ww2-yu/italijanske-uniforme/README.md) |
| Kadar | Ono što kamera obuhvata na ekranu; u animaciji i jedna slika, odnosno polje atlasa | [Završna dorada](ART.md#završna-dorada-3d-scene) |
| Kompletan lik | Lik sa svim standardnim klipovima, u pogledima svoje uloge | [Kompletan lik](ART.md#kompletan-lik-i-pogledi) |
| Leševi | [Corpses](../core3d/actor/Corpses.js): zamrznuti pali vojnici, crtani zajedno po parčetu terena | 3D igre |
| Maskirna, camo | Varijacija u maskirnoj šari; nemački SS vojnici nose letnju Platanen šaru, na bluzi ili šinjelu i navlaci šlema, a od oznaka samo one na kragni | [Maskirne uniforme](../pages/uniforme.html#maskirne-uniforme-i-navlake) |
| Mapa uniformi | [UNIFORME](ART.md#mapa-uniformi): jedan unos po uniformi sa više slika, obavezan uzor za nemački art | [Uniforme](ART.md#uniforme) |
| Oznake, oznake jedinice | Oznake su znaci na uniformi (kragna, rukav, šlem), ušiveni preko modela [wearInsignia](../core3d/actor/characters/wearInsignia.js); standardne su iste za celu vojsku, a oznake jedinice su zapis u [ssUnits.js](../core3d/actor/derived/ww2/ssUnits.js) koji ih menja na svom mestu, na svakoj varijaciji. Podrazumevana jedinica SS vojnika je „Prinz Eugen”, a drugu zadaje nivo, kao i lice: [soldierDress](../core3d/actor/characters/soldierDress.js), lica mitraljesca u `gunnerFaces`. Maskirne bluze SS mitraljesca, Strelca (lovca) i Pešadijskog strelca istorijski su bez oznaka | [Oznake jedinica](../pages/oznake.html#oznake-jedinica) |
| Partizanka, triglavka | Kapa partizana u artu projekta | [Prihvaćen art](IGRE.md#prihvaćen-art-projekta) |
| Pogled, prikaz, perspektiva, POV: bočno, spreda, odozgo | Ugao iz kog se predmet vidi: igra ga zadaje projekcijom kamere, a atlas nosi `view` (`side`, `front`, `rear`), pogled za koji je nacrtan | [Kompletan lik](ART.md#kompletan-lik-i-pogledi) |
| Pre Starta | Sve što igra učita pre nego što igrač pritisne Start; meri se `npm run load-size`, cilj je najviše 5 MB | [OPTIMIZACIJA](OPTIMIZACIJA.md#ciljevi) |
| Precrtavanje | Nov crtež preko izvorne slike ili postojeće teksture 3D modela, u traženom stilu, bez menjanja geometrije | [Izvori i priprema](ART.md#izvori-i-priprema) |
| Prolazni dim | [FadingSmoke](../core/actor/effects/FadingSmoke.js): dim bez goriva koji se raziđe | [Oštećenja](ART.md#oštećenja) |
| Sidrište; linija oslonca | Tačka kadra vezana za položaj objekta; linija na kojoj čizme, točkovi ili trup naležu na tlo | [ART](ART.md#2d-akteri) |
| SMB | Sivomaslinasta boja, boja uniformi JNA i predratne jugoslovenske M1922 koju nose četnici, bez zvaničnog koda boje. SMB projekta, zadat u [uniform_colors.py](../scripts/uniform_colors.py), je srednji ton nacrtanog pixel art sukna nemačkog strelca; u katalogu ga nosi Savina varijacija `smb` | [uniform_colors.py](../scripts/uniform_colors.py) |
| Šaranje | Bočno pomeranje cevi automata dok puca: `sway` u [burstClip](../core3d/actor/characters/burstClip.js) | [Pokreti koje Mixamo nema](LIKOVI-3D.md#pokreti-koje-mixamo-nema) |
| Težina modela, optimizacija | Težina je MB na disku i broj trouglova; optimizacija smanjuje oboje bez vidljive razlike, dokazano snimcima pre i posle: decimacija ([fbx-decimate](../scripts/fbx-decimate.py), [glb-decimate](../scripts/glb-decimate.py)), uklanjanje nekorišćenog, teksture po veličini na ekranu | [OPTIMIZACIJA](OPTIMIZACIJA.md), [OBRADA-3D](OBRADA-3D.md) |
| Tragovi rata, rekviziti bojišta | Olupine, poginuli i drugi nepokretni elementi ambijenta | [Pali borci i olupine](ART.md#pali-borci-i-olupine) |
| Vidljivost, magla | [visibility](../core3d/visibility.js): ista daljina skriva prizor i ograničava pogled boraca, pa niko ne puca iz magle | [Završna dorada](ART.md#završna-dorada-3d-scene) |
| Završna dorada, final touch | Kadar, atmosfera, tragovi razaranja i optimizacija nivoa na kraju rada; uzor je Drvar ([veština](../.agents/skills/final-touch/SKILL.md)) | [Završna dorada](ART.md#završna-dorada-3d-scene) |
| **KATALOG** | | |
| Art katalog | [art/index.html](../art/index.html): izvorni art po folderima `assets/images/armies` i `assets/models`, bez pripremljenog game-ready arta | [Art katalog](KATALOG.md#art-katalog) |
| Frakcija, vojska | Sekcija kataloga po vojsci uniforme (`army`): Partizani, Nemci, Četnici, Italijani | [Uniforma i pripadnost](KATALOG.md#uniforma-i-pripadnost) |
| Izgled, varijacija; oružje | Izbori unutar stavke kataloga, `looks` i `weapons` priče; varijacija je samo izgled: uniforma, boja, lice | [Stavke kataloga](KATALOG.md#stavke-kataloga-i-varijante) |
| Kandidat | Akter u katalogu pre izbora za nivo | [Stavke kataloga](KATALOG.md#stavke-kataloga-i-varijante) |
| Katalog | [pages/catalog.html](../pages/catalog.html) i `catalog/` | [KATALOG](KATALOG.md) |
| Panel kataloga | Desna kolona priče: strana, stanja i radnje, pucanja, praćenje kamerom, zdravlje i Info | [Upotreba](KATALOG.md#upotreba) |
| Priča, pozornica | Unos u `catalog/stories/`; `Stage2D`/`Stage3D` | [KATALOG](KATALOG.md) |
| Pucanja: down, drop, behind | Dugmad panela za pojedina oružja aktera (`shots`): svako nanišani i stavi akter u `attack` | [Dodavanje priče](KATALOG.md#dodavanje-priče) |
| Rafal | Pucanje automatskog oružja u katalogu, koje traje dok se ne vidi više trzaja; stojeći rafal 3D lika pravi se od njegovog stava ([burstClip](../core3d/actor/characters/burstClip.js)) | [KATALOG](KATALOG.md), [OBRADA-3D](LIKOVI-3D.md#pokreti-koje-mixamo-nema) |
| Rod, jedinica, uniforma | Polja Info vojnika: `branch`, `unit`, `name`; ime vojnika je rod iz uniforme i uloga iz oružja, kao „Pešadijski strelac” | [Uniforma i pripadnost](KATALOG.md#uniforma-i-pripadnost) |
| Stanja i radnje | Dugmad panela: stanja (`states`) i radnje (`acts`), uvek istim redom: mirovanje, kretanje, stav, priprema, napad, pogodak, kraj ([stateOrder](../catalog/stateOrder.js)) | [Dodavanje priče](KATALOG.md#dodavanje-priče) |
| Zamenik | Nevidljiva meta na pozornici kataloga (`stage.target`) umesto protivnika | [Pozornica](KATALOG.md#pozornica) |
| **NASLOVNA I PROZORI** | | |
| Besplatno, TRY | Scena koja se gleda, ne igra: geter `free` u [Scene](../core/Scene.js) | [Naslovna](UI.md#naslovna-i-novčići) |
| Džep, žetoni | [Arcade](../ui/Arcade.js): novčanik i naplata partije | [Naslovna](UI.md#naslovna-i-novčići) |
| Kartica | Ormarić igre na naslovnoj (`.arcade-cabinet`), sa naslovom „Godina: Naslov” | [Naslovna](UI.md#naslovna-i-novčići) |
| Najava bojišta | Kratak natpis mesta i perioda na početku runde ([BattleBackground](../scenes/syrmian-front/BattleBackground.js)) | Ustanak, Tenkići |
| Uvod | Početni prozor igre, kratko vojno naređenje | [Prozori](UI.md#prozori) |
| **AKTERI I PREDMETI IGARA** | | |
| Avionče | [FighterBomber](../core/gameplay/bodies/aircraft/FighterBomber.js) | Vis |
| Kamenko, Balonko, Laveni | Kože `STONE`, `DISCO` i `LAVA` u [Avatar.js](../core3d/actor/characters/Avatar.js) | Avatar |
| Kraljica | Boss, najjači protivnik nivoa; u Visu He 111 ([AttackPlane](../core/gameplay/bodies/aircraft/AttackPlane.js) vrste `boss`) | Vis |
| Kuća-bunker | [Bunker](../core/objects/Bunker.js) sa [mitraljescem](../core/gameplay/bodies/soldiers/MachineGunner.js) u prozoru; betonski bunker Za Trst je drugo telo ([Bunker](../core/gameplay/bodies/artillery/Bunker.js)) | Krupanj, Ustanak |
| Minobacač | [Mortar](../core/gameplay/bodies/artillery/Mortar.js); [posada](../core/gameplay/bodies/soldiers/CannonCrew.js) je zaseban akter | Ustanak |
| Molotovljev koktel | [ThrownMolotov](../core/actor/effects/ThrownMolotov.js): obara pešake i pali vozilo | Otpisani |
| Nišandžija, punilac | Posada topa; pogoci prvo obore nišandžiju | Jablanica |
| Odred, juriš | [Assault](../core/gameplay/controllers/Assault.js) sa odredom `Squad`: skokovi od zaklona do zaklona | Kraljevo |
| Poljski top | [FieldGun](../core/gameplay/bodies/artillery/FieldGun.js) | katalog |
| Poslužilac, strelac, zastavnik | Ljudi uz minobacač; preživeli redom zamenjuje poslužioca | Ustanak |
| Potera, progonitelj, uzbuna | [PursuitAI](../core/gameplay/controllers/PursuitAI.js), uzvik `raiseAlarm` | Crveni krst |
| Potez | [Potez](../core/gameplay/bodies/aircraft/Potez.js), isto telo i za Spitfire u Za Trst | Franjo Kluz, Za Trst |
| Potisak | Napunjena snaga hica tenka, traka gore desno ([TankGun](../core3d/physics/TankGun.js)) | Kraljevo |
| Predaja | Spuštanje zastave i ponuda predaje branilaca ([SurrenderChoice](../scenes/jablanica/SurrenderChoice.js)) | Jablanica |
| Tenkić | [Tank](../core/gameplay/bodies/vehicles/Tank.js), isto telo za igrača i neprijatelje | Tenkići, Za Trst |
| Vojnici bočno | Telo [SideSoldier](../core/gameplay/bodies/soldiers/SideSoldier.js) i prikaz [SideSoldierSprite](../core/actor/soldiers/SideSoldierSprite.js), zajednički za sve 2D igre, bočne i spreda; pogled bira atlas | Ustanak, Franjo Kluz, Za Trst, Neretva, Otpisani, Krupanj, The Germans Advance |
| Vojnici spreda | U 2D isti vojnik kao bočno, sa pogledom spreda, upravljačem [ViewerFighter](../core/gameplay/controllers/ViewerFighter.js) koji puca na igrača i otvorom [OpeningView](../core/actor/OpeningView.js) (rov, zaklon, prozor); u 3D telo [FrontSoldier](../core/gameplay/bodies/soldiers/FrontSoldier.js) | Neretva, Otpisani, Drvar |

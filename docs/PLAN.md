# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [IGRE](IGRE.md) i README igre, [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

**Zajednički poslovi**

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| 1 | [LOOKS-CATALOG-ONLY](#looks-catalog-only) | Likovi u igrama samo sa zvaničnim varijacijama iz kataloga, uz statičku zabranu golih modela | Claude | 📋 TODO |
| 2 | [ART-TANKS-T34-PZ4](#art-tanks-t34-pz4) | Nova 2D slika T-34-85 i Panzera IV umesto Panthera i Tigra | Codex | 📋 TODO |
| 3 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača | Claude | 🔄 In progress |
| 4 | [QA-MOBILE-ALL](#qa-mobile-all) | Proveriti i osposobiti sve igre za upotrebu i igranje na mobilnom | Claude | 📋 TODO |
| 5 | [TZ-02](#tz-02) | Produžiti prekratke nivoe | Claude | 📋 TODO |
| 6 | [ART-AIRCRAFT-MATERIALS](#art-aircraft-materials) | Preostala optimizacija materijala i priprema starih modela aviona | Codex | 📋 TODO |
| 7 | [ART-VEHICLE-MATERIALS](#art-vehicle-materials) | Materijali i priprema ostalih vozila prema statičkom pregledu | Codex | 📋 TODO |

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

<a id="todo"></a>
## Zajednički poslovi

<a id="looks-catalog-only"></a>
### LOOKS-CATALOG-ONLY · Likovi samo sa zvaničnim varijacijama iz kataloga

Veoma bitno za igru (vlasnik). Pravilo je da svaki izgled ide preko kataloga, pa brisanje varijacije u katalogu briše je iz celog projekta. Posao je na više dana; pre početka vlasnik odobrava prelazak opisa varijacija iz kataloga u `core3d`.

**Urađeno:** posada topa ([Crew.js](../core3d/actor/artillery/Crew.js)) više ne uzima gol model: nišandžija nosi „Osnovna” (`variants.strelac`), punilac „Maskirna” radnika; test je u [jablanicaScene.test.js](../tests/unit/jablanicaScene.test.js), nepokrenut.

**Kako se pravilo zaobilazi danas:**
- **Gol model.** Modul izgleda izvozi sirov model, a igra ga klonira bez odeće, pa se vidi tekstura ugrađena u fajl modela, koju katalog ne prikazuje i ne može da obriše. Sirove modele (`regular`, `resistanceFighterModel`, `lowpoly`, `riflemanModel`, `partisanModel`) iz [partisanLooks.js](../core3d/actor/derived/ww2/partisanLooks.js) i [Partisan.js](../core3d/actor/derived/ww2/Partisan.js) uvoze [MortarCrew.js](../core3d/actor/artillery/MortarCrew.js), [InfantryFighter.js](../core3d/actor/characters/InfantryFighter.js) (samo animacije pada i hoda), [PartisanAim.js](../core3d/actor/derived/ww2/PartisanAim.js), [PartisanCap.js](../core3d/actor/derived/ww2/PartisanCap.js), [PistolHolster.js](../core3d/actor/derived/ww2/PistolHolster.js) i [Oštrelj](../scenes/ostrelj/Main.js).
- **Izgled sastavljen u igri.** U [positions.js](../scenes/jablanica/positions.js) Jablanice nijedan saborac nije varijacija iz kataloga kakva jeste: žene se oblače preko `womanAtPost`, strelac nosi Kočin portret (`kocaPortrait`), radnik lice zarobljenika (`prisonerFaces`), a dva lika Sutjeska i Nikoletinu odeću na modelu strelca odnosno sovjetskom modelu. Katalog nudi lica kao izbor uz varijaciju, ali igra ih spaja sama, mimo kataloga.
- **Varijacija koju katalog ne prikazuje.** `mitraljezac` u [partisanLooks.js](../core3d/actor/derived/ww2/partisanLooks.js) je na sovjetskom modelu (`riflemanModel`), a [characters3d.js](../catalog/stories/characters3d.js) izostavlja varijacije sovjetskog modela, pa Jablanica koristi izgled kog nema u katalogu.
- **Izgled izmišljen u katalogu.** Katalog sam pravi deo varijacija (`moduleLook`, `clothesOf`, `faceOption`, Maskirna radnika kao `baseLooks`, Osnovna kao `{ id: 'original' }` za module bez `looks`), pa igre do njih ne mogu da dođu, a moduli likova ([`core3d/actor/derived/ww2`](../core3d/actor/derived/ww2/)) nemaju jedan oblik: neki imaju `looks`, neki `variants` (`withDefaultLook`), a većina samo `description` sa ugrađenom teksturom.

**Plan:**
- [ ] **Knjiga izgleda u `core3d`.** Sve varijacije i izbori (lice, kapa, oprema) koje katalog prikazuje prelaze iz [characters3d.js](../catalog/stories/characters3d.js) u jedan modul u `core3d` (npr. `core3d/actor/looks/`), po liku: ime varijacije, model, odeća (`outfit`, `dress`, `pixelMaps`), oružje i dozvoljeni izbori. Katalog samo prikazuje tu knjigu, a ne izmišlja izglede; `core3d` i igre ne smeju da uvoze katalog, pa knjiga mora biti ispod obe strane. „Osnovna” tekstura modela je varijacija samo ako je knjiga navodi.
- [ ] **Jedna kapija.** Lik u 3D igri pravi se samo preko jedne funkcije, npr. `figureOf(lik, varijacija, { lice })`, koja traži lik, varijaciju i izbore po imenu u knjizi i odbija sve ostalo. Kroz nju idu [makeCharacter](../core3d/actor/characters/makeCharacter.js), [makeInfantryFighter](../core3d/actor/characters/InfantryFighter.js), [Crew](../core3d/actor/artillery/Crew.js) i [MortarCrew](../core3d/actor/artillery/MortarCrew.js). Varijacija obrisana iz knjige pada na podrazumevanu, kao danas `withDefaultLook`.
- [ ] **Igre biraju po imenu.** [positions.js](../scenes/jablanica/positions.js) Jablanice i ostale igre navode lik, varijaciju i lice iz knjige umesto da ih sastavljaju; `mitraljezac` dobija mesto u katalogu ili ga menja postojeća varijacija.
- [ ] **Moduli bez golog modela.** Moduli likova izvoze igrama samo knjigu i animacije (pad, hod, poza); sirov model ostaje unutar modula i knjige.
- [ ] **ESLint.** U [eslint.config.mjs](../eslint.config.mjs) `no-restricted-imports` sa `importNames` zabranjuje uvoz sirovih modela svuda osim u knjizi i modulima likova, a `no-restricted-syntax` zabranjuje putanju do `.fbx`/`.glb` lika napisanu u igri. ESLint ne hvata putanju sklopljenu iz delova, novi modul sa modelom pod novim imenom ni igru koja od varijacije uzme samo `model`; to hvata kapija.
- [ ] **Provera.** Test ili [provera projekta](../scripts/check-project.js) traži da katalog prikazuje svaku varijaciju iz knjige i da svaki lik koji igre prave prolazi kroz kapiju.
- [ ] **Dokumentacija.** Pravilo upisati u [ARHITEKTURA](ARHITEKTURA.md).

<a id="art-tanks-t34-pz4"></a>
### ART-TANKS-T34-PZ4 · T-34-85 i Panzer IV u 2D

Naš tenk nalik Pantheru i nemački Tigar I ne odgovaraju ratištu: ni jednog ni drugog nije bilo u Jugoslaviji ([enciklopedija](../data/theatre/tanks.json)). Zamenjuju ih T-34-85, koji je Crvena armija imala u Jugoslaviji od jeseni 1944, a partizanska 2. tenkovska brigada od marta 1945. na Sremskom frontu i do Trsta, i Panzer IV, potvrđen kod Nemaca u Jugoslaviji (vlasnik).

- [ ] Nacrtati oba tenka u bočnom profilu, u stilu i slojevima postojećih profila [M15/42 i StuG III](../core/actor/battlefieldTankProfiles.js): telo po slojevima, posebna cev, pogoci po oklopu i olupina, prema pravilima iz [ART](ART.md) i veštini za 2D art. T-34-85 nosi oznake 2. tenkovske brigade, a Panzer IV nemačke; izgled se proverava prema fotografijama iz izvora.
- [ ] Zameniti `partisanTank` i `germanTank` u [tankLooks](../core/actor/tankLooks.js), za [Sremski front](../scenes/syrmian-front/README.md) i [Trst](../scenes/trieste/README.md), i ispraviti njihove README-e i oznaku tipa u modelPerformance (`tiger-i`); proveriti da mere tenka, cev i pogoci odgovaraju novim slikama.

<a id="tz-01"></a>
### TZ-01 · Preostali botovi i izbor težine

Claude dovršava preostale poslove; raspon pobeda i pravila podešavanja određuju [IGRE](IGRE.md#sastav-igara). Bot koristi stvarnu logiku igre, slučajnost sa semenom i taktike prosečnog igrača. Pokretanje i novo merenje prate [dozvole za provere](DOCS.md#rad-agenata).

- [ ] **Franjo Kluz:** dovršiti vazdušnu borbu [bota](../scripts/bot/franjo-kluz.js) za treću misiju, koja traži obaranje svih napadača, pa izmeriti i podesiti težinu. Prve dve misije imaju postojeće taktike `low`, `high` i `top`.
- [ ] **Trst:** tenku u koloni dati vožnju i nišanjenje kao [botu](../scripts/bot/trieste.js), u [TankAI](../core/gameplay/controllers/TankAI.js). Za merenje igrača u tenku koristiti `gunner`; rezultat `plane`, u kome računar vodi oba vozila, nije mera igranja čoveka. Pravila nivoa su u [README-u](../scenes/trieste/README.md).
- [ ] **Tri nivoa težine za sve igre:** uvesti zajednički modul sa množiocima štete, preciznosti i reakcije neprijatelja i zdravlja igrača; srednji nivo je sadašnja igra. Izbor čuvati u [podešavanjima](../ui/settings.js), a svaka igra koristi svoje imenovane mere prema [arhitekturi](ARHITEKTURA.md#obrasci-pri-nadogradnji). Bot meri svaki nivo zasebno; tekst izbora na ekranu čeka odobrenje.

<a id="tz-02"></a>
### TZ-02 · Produžiti prekratke nivoe

Bot je izmerio trajanje partije (vreme igre, bez uvoda i menija; čovek igra duže) po 6 partija svake taktike. Krupanj ostaje kakav je, Sremski front sme da bude brz duel (dobio je samo dvostruko zdravlje tenkova), a Mesečevo sletanje nije deo ovog posla (vlasnik). Pobeda u svakom nivou treba da traje bar oko 2 minuta igre, a težina posle izmene ostaje u rasponu iz [IGRE](IGRE.md#sastav-igara), uz novo merenje.

| Igra | Partija | Do pobede | Predlog (čeka odobrenje) |
|---|---|---|---|
| [Crveni Krst](../scenes/crveni-krst/) | 45 s | 187 s | Pobeda je dovoljno duga, a kratki porazi dolaze od otkrivanja; ništa se ne menja dok drugi nivoi ne budu gotovi. |
| [Neretva](../scenes/neretva/) | 82 s | 130 s | Treća etapa, odbrana prelaza preko porušenog mosta, ili više napadača u obe etape. |

<a id="qa-mobile-all"></a>
### QA-MOBILE-ALL · Sve igre upotrebljive i igrive na mobilnom

Claude proverava sve 2D i 3D igre iz [spiska igara](../games.js) i otklanja prepreke zbog kojih neka igra nije upotrebljiva ili igriva na telefonu. Uspešno učitavanje samo po sebi nije dovoljna provera.

- [ ] Za svaku igru proći pokretanje, uputstvo, stvarno igranje, pobedu ili poraz, pauzu i nastavak, ponovno igranje i povratak na naslovnu. Sve obavezne radnje moraju biti dostupne dodirom, bez tastature i miša, uz više istovremenih dodira gde ih igra traži.
- [ ] Proveriti čitljivost teksta, veličinu i položaj komandi, HUD, preklapanja i elemente van ekrana na manjim telefonima. Proveriti polaganje i uspravljanje telefona, kao i da dodiri za igranje ne izazivaju neželjeno skrolovanje ili zumiranje stranice.
- [ ] Proveriti odziv komandi, učitavanje i performanse tokom stvarne partije, uključujući najveću gužvu. Koristiti postojeći [mobile-check i touch probe](TESTING.md), uz ciljanu proveru toka igre; jasno razlikovati emulaciju telefona od provere na stvarnom uređaju.
- [ ] U ovoj stavci pratiti koje su igre proverene i šta još treba popraviti. Posle ispravke ponoviti pogođeni tok i potvrditi da igra može normalno da se igra i završi na mobilnom.

<a id="art-aircraft-materials"></a>
### ART-AIRCRAFT-MATERIALS · Preostala priprema aviona

Materijalne dorade i ograničenja pregleda dokumentovani su uz [ponovljivu pripremu](../assets/images/sources/aircraft/material-review/README.md), a pravila u [obradi modela](OBRADA-3D.md#model-je-bled-ili-presjajan). Zajednički standard znači pravilnu namenu materijala i zapis boje; različite istorijske šeme i crteži ne izjednačavaju se globalnim zatamnjivanjem. Ne precrtavati prihvaćen Ju 87 lowpoly 2. Uzimati tekuće modele, bez vraćanja nezavisnih izmena geometrije iz starijih kopija.

- [ ] **C-47 — zasebna optimizacija materijala.** U `assets/models/aircraft/douglas-c-47/model.glb` strogo jednake definicije, uključujući `extras`, ponavljaju se 31 put unutar istih meševa. Proveriti potrošače imena i mogućnost spajanja odgovarajućih primitiva bez promene UV, tekstura, normala, čvorova i pokretnih delova. Meriti stvaran broj crtanja pre i posle; smanjen broj definicija nije sam dokaz dobitka. Katalog i snimci ovog modela traže novu ciljanu dozvolu. Ovo je optimizacija, nije preostala potvrđena greška boje.
- [ ] **B-25 — jedno ponavljanje unutar meša.** U `assets/models/aircraft/north-american-b-25-mitchell/model.glb` proveriti da li spajanje donosi korist uz neizmenjene imenovane slotove koje koristi `core3d/actor/aircraft/bomberLooks.js`. Ne spajati materijale različitih nacrtanih mapa samo zato što su im izvorne definicije iste; proveriti oba izgleda i položaje oznaka. Ostala ponavljanja pregledanih aviona uglavnom su u odvojenim meševima, a Storch ima različit `extras.bare`: ne spajati ih naslepo.
- [ ] **Stari modeli — namena i priprema pre ponovne upotrebe.** U folderu su 58 modela i zasebna elisa: 46 modela iz bazena, pet posebnih modula bombardera/lovaca i Ju 52 iz `catalog/stories/drvar.js` imaju aktivne priče; preostalih šest su FBX `biplane-bristol-f2b`, `biplane-sopwith`, `heinkel-he-111`, OBJ `dornier-do-217`, `junkers-ju-87-stuka` i GLB `bomber-lancaster`. Sam format nije vizuelna greška. Pre ponovne upotrebe rešiti nedostajuću `heinkel-he-111/default-grey.webp` ili ukloniti nepotrebnu vezu ka slici u FBX-u, i pripremiti tri mape Do 217 na najviše 512 px (`DORNFU3D.webp` 1000 × 249, `DORNFU5D.webp` 640 × 1041, `DORNFU6D.webp` 1000 × 234), uz izvornike i poređenje detalja. Proveriti poreklo ravnih boja Lancastera pri ponovnom uključivanju i dopuniti potrebne README-e; ne dodavati stare modele automatski u aktivan katalog. Spoljašnje JPEG kopije Lancastera nisu razlog da se menjaju njegove ispravne ugrađene WebP mape.

<a id="art-vehicle-materials"></a>
### ART-VEHICLE-MATERIALS · Materijali i priprema ostalih vozila

Obuhvat su tenkovi, oklopna vozila, automobili, kamioni, zaprege, lokomotive i vagoni, čamac, podmornica i lunarni modul, sa registrovanim izvornim izgledima iz `data/pixelArt.json`. Mostovi, pruge i svemirska stanica su infrastruktura. Nalazi su statički: čitani su materijali, veze i slike, izabrani modeli dekodirani radi merenja površina; pregledač i renderi nisu pokretani. Modeli nisu menjani. Postupak vodi [obrada modela](OBRADA-3D.md#model-je-bled-ili-presjajan); tehničke mogućnosti optimizacije nisu same po sebi greške boje ili sjaja.

- [ ] **Prvo priprema prevelikih mapa aktivnih vozila.** Sačuvati izvornike, oštrinu oznaka i sve aktuelne UV, geometriju, pokretne delove i podrazumevane izglede. Nije potrebno novo bojenje.

  | Model | Fajl i potvrđen nalaz |
  |---|---|
  | Hotchkiss H35 — izvorni izgled | U `assets/models/tank/hotchkiss-h35/art-source/dunkelgrau.glb` preostala tri albeda, `art-source/dunkelgrau-{body,running-gear,turret}.webp`, imaju 1024 × 1024. Njihovu pripremu do 512 proveriti zasebno, uz očuvan izvorni izgled. Zajedničke AO mape već su 512 px, a bojene mape podrazumevanog izgleda 256 px; njih ne obrađivati ponovo. Ne menjati nepovezani francuski izvor `tank/hotchkiss-h35.glb` usput. |
  | Sd.Kfz. 233 | `assets/models/vehicle/armored-car/sdkfz-233/model.glb`: mapa bojenih ploča 0 ima 1024 × 1024. Pripremiti do 512 uz proveru sitnih detalja; slika guma i njihovi UV ostaju isti. |
  | Tiger I | `assets/models/tank/tiger-i/model.fbx`: korišćena `a80e4e1c-82ed-4e8f-9efc-2c3f907dbb71.webp` ima 1024 × 1024. Proveriti sve materijale koji je dele i pripremiti do 512 px. |
  | Volkswagen Typ 82e | `assets/models/vehicle/car/volkswagen-typ-82e/model.fbx`: korišćena `ColormapGloss1_baseColor.webp` ima 1024 × 512. Pripremiti do 512 uz isti odnos stranica. |

- [ ] **BR 50 — ciljana provera sjaja, još nije potvrđena vizuelna greška.** `assets/models/vehicle/train/br50/model.glb` ima jedan materijal `Texture` za celu lokomotivu sa tenderom. Zeleni kanal pakovane mape daje prosečnu hrapavost oko 0,30, metalnost je već izričito 0. Proveriti pod istim svetlom bojeni kotao, tender i metalne detalje, pre menjanja mape; ne prigušiti sve kao jednu površinu naslepo. Sačuvati `MASK` providnost ograda/paoka i oblik točkova. Isti parametri su u registrovanom izvornom izgledu. Katalog i snimci traže ciljanu dozvolu.
- [ ] **Nedovršena priprema za isporuku — odvojeno od izgleda.** Oba aktivna modela Sd.Kfz. 222, `vehicle/armored-car/sdkfz-222/model.glb` i `german-dunkelgrau.glb`, nemaju Draco (4330 trouglova svaki). Proveriti poslednji korak izvoza i meriti uštedu uz očuvan centar i kretanje točkova; ne vraćati stare modele. Aktivni `tank/t-34-85/pixel.glb` ima šest PNG slika za koje postojeća WebP priprema daje manje slikovne podatke, a `vehicle/train/br57-armored-tender/model.glb` jednu. Uporediti ukupan završni GLB, ne samo veličinu slike. Sitni PNG u podrazumevanom Luchsu nije razlog za dodatno gubitno kodiranje bez stvarne koristi. Svi ovi putevi su pod `assets/models/`.
- [ ] **Čišćenje i jednaki materijali samo gde postoji dobitak.** U Opelu `vehicle/truck/opel-blitz/model.glb` mapa emisije trupa ima sve RGB piksele 0: trup ne svetli, ali samplerska veza i slika mogu biti nepotrebni. Pri optimizaciji proveriti sve čitaoce pre uklanjanja, uključujući registrovani izvorni izgled i postupak koji ponavlja pixel art. Nekorišćene slike postoje u `tank/m4-sherman-lowpoly/model.glb`, `vehicle/armored-car/sdkfz-250-11/model.glb` i modelu zaprege; proveriti tekuće fajlove pre čišćenja. Strogo jednake definicije postoje, između ostalih, u SU-85 i SU-100 (po dve suvišne definicije); proveriti imena, `extras.bare`, odvojene gusenice, UV pomeranje, kupole, varijacije i stvaran broj crtanja kroz `mergeStill`. Jednaki PBR parametri ne znače da su leve i desne pokretne površine zamenljive.
- [ ] **Arhive pre eventualne ponovne upotrebe.** Za stari OBJ `assets/models/ship/boat/E8WFREKPO0G38Y7T5BWRIUJV6.obj` MTL traži nepostojeću `default-grey.jpg`; nema pronađene aktivne registracije. Pre uključivanja rešiti sliku ili suvišnu vezu. U starom `assets/models/vehicle/truck/truck-siluete.fbx` materijali `Material.003` i `Material.004` imaju istu difuznu i spekularnu boju, sjaj oko 2,95 i faktore odsjaja oko 0,43/0,41: proveriti lažni FBX odsjaj ako se model bude koristio. Ne unositi arhive u katalog automatski.

**Ograničenja i izuzeci koje treba sačuvati:** nizak sjajni prag stakla/hroma i emisija farova nisu kvar. Emisivni `Material.015` Forda A limuzine pripada prednjim farovima (12 trouglova, oko 0,14% površine). `LightWood` drvenog vagona zauzima samo dva trougla i oko 0,24% površine, pa nije dokaz da ceo vagon ima plastičan sjaj. Willys MB lowpoly namerno ostaje `unlit` zbog naslikanih senki; ne uklanjati taj postupak. Bela osnova Panzera II lowpoly množi boje temena, Renault FT dobija spoljašnju sliku kroz `core3d/actor/derived/Tank.js`, a beli materijal niske platforme ima `BLEND` i alfu 0. Pomoćni `wheel.glb` fajlovi BA-20 i Pume nisu zasebna vozila u katalogu. Različite vojne i civilne boje ne pretvarati u jednu paletu.

## Ideje za kasnije

Ne rade se sada (vlasnik).

- Nivoi sa diverzijama: miniranje pruge i dizanje voza u vazduh.

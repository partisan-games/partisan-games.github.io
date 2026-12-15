# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [IGRE](IGRE.md) i README igre, [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

**Zajednički poslovi**

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| 1 | [QA-MOBILE-ALL](#qa-mobile-all) | Proveriti i osposobiti sve igre za upotrebu i igranje na mobilnom | Claude | 📋 TODO |
| 2 | [ACTOR-ONE-SOURCE](#actor-one-source) | Izgled i ponašanje aktera na jednom mestu, ne po igrama | Claude | 📋 TODO |

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

<a id="todo"></a>
## Zajednički poslovi

<a id="qa-mobile-all"></a>
### QA-MOBILE-ALL · Sve igre upotrebljive i igrive na mobilnom

Claude proverava sve 2D i 3D igre iz [spiska igara](../games.js) i otklanja prepreke zbog kojih neka igra nije upotrebljiva ili igriva na telefonu. Uspešno učitavanje samo po sebi nije dovoljna provera.

- [ ] Svaku igru odigrati dodirom do pobede ili poraza u emulaciji telefona (bot ili `npm run probe`, uz vlasnikovo odobrenje pregledača), uz više istovremenih dodira gde ih igra traži, i popraviti šta zapne.
- [ ] **Brzina na pravom telefonu:** u emulaciji bez grafičke kartice Kraljevo (oko 90 ms), Jablanica i Rajlovac (povremeno preko 100 ms) troše vreme na crtanje, koje se tako ne može izmeriti; proveriti na stvarnom uređaju.

<a id="actor-one-source"></a>
### ACTOR-ONE-SOURCE · Izgled i ponašanje aktera na jednom mestu

Cilj (vlasnik): svaki akter ima izgled i ponašanje opisane jednom, u zajedničkom kodu (`core/`, `core3d/`, `data/`); igra ga samo bira, postavlja i po potrebi zadaje svoj imenovani izuzetak. Plan je po vrsti aktera, ne po igri; prva grupa (FS) je 2D vojnik spreda u Neretvi i Beogradu. Proveren u kodu na `b3fc44e4` sa necommitovanim izmenama radnog stabla.

Redosled je po važnosti. Koraci 1–19 uklanjaju isto pravilo ili podatak napisan u više igara i neslaganje igre i kataloga; koraci 20–27 samo premeštaju aktera jedne igre u zajednički kod i rade se kasnije. Opisani su jednim redom; kad dođu na red, dobijaju proveru po opštim pravilima ispod (testovi, priča u katalogu, snimak pre i posle).

| # | ID | Korak | Ko | Status |
|---|---|---|---|---|
| 1 | [FS-01](#fs-01) | Upravljač paljbe ka posmatraču | Claude | 📋 TODO |
| 2 | [FS-02](#fs-02) | Zajednički prikaz otvora | Claude | 📋 TODO |
| 3 | [FS-03](#fs-03) | Visina mete i hod nalevo u zajedničkom prikazu | Claude | 📋 TODO |
| 4 | [FS-04](#fs-04) | Atlasi spreda spremni za zajednički prikaz | Claude | 📋 TODO |
| 5 | [FS-05](#fs-05) | Neretva na vojniku iz kataloga | Claude | 📋 TODO |
| 6 | [FS-06](#fs-06) | Beograd na vojniku iz kataloga | Claude | 📋 TODO |
| 7 | [FS-07](#fs-07) | Katalog spreda samo kroz zajedničkog vojnika | Claude | 📋 TODO |
| 8 | [FS-08](#fs-08) | Uklanjanje starog 2D prikaza i dokumenti | Claude | 📋 TODO |
| 9 | [FS-09](#fs-09) | Završna provera 2D vojnika | Claude | 📋 TODO |
| 10 | [AOS-01](#aos-01) | Zajedničko pravilo eksplozije; 3D igre na njemu | Claude | 📋 TODO |
| 11 | [AOS-02](#aos-02) | 2D igre na pravilu eksplozije | Claude | 📋 TODO |
| 12 | [AOS-18](#aos-18) | Zajedničko pravilo gaženja; Kraljevo i Dalmacija na njemu | Claude | 📋 TODO |
| 13 | [AOS-06](#aos-06) | Mere i brzina udarca 3D lika na jednom mestu | Claude | 📋 TODO |
| 14 | [AOS-07](#aos-07) | Zvuk pucnja po oružju | Claude | 📋 TODO |
| 15 | [AOS-09](#aos-09) | Upravljač 2D vojnika na položaju (Trst, Franjo Kluz) | Claude | 📋 TODO |
| 16 | [AOS-05](#aos-05) | Lik u prvom licu: jedan zajednički prikaz | Claude | 📋 TODO |
| 17 | [AOS-14](#aos-14) | Dalmacija: mase iz statistika, zvuk motora deljen | Claude | 📋 TODO |
| 18 | [AOS-08](#aos-08) | Klipovi i odeća mimo knjige izgleda | Claude | 📋 TODO |
| 19 | [AOS-17](#aos-17) | ARHITEKTURA i provera kataloga | Claude | 📋 TODO |
| 20 | [AOS-11](#aos-11) | Vozila Beograda i bačeni Molotov u zajednički 2D kod | Claude | 📋 TODO |
| 21 | [AOS-12](#aos-12) | Nišandžija tenka iz Trsta u zajednički upravljač | Claude | 📋 TODO |
| 22 | [AOS-10](#aos-10) | Saputnik iz Crvenog krsta u zajednički upravljač | Claude | 📋 TODO |
| 23 | [AOS-13](#aos-13) | Dim i zvuci voza u `Train` | Claude | 📋 TODO |
| 24 | [AOS-03](#aos-03) | 2D efekti pogotka u zajednički kod | Claude | 📋 TODO |
| 25 | [AOS-04](#aos-04) | 3D efekti, tragovi i granata u zajednički kod | Claude | 📋 TODO |
| 26 | [AOS-15](#aos-15) | Mali akteri jedne igre u zajednički kod | Claude | 📋 TODO |
| 27 | [AOS-16](#aos-16) | Sudar čamca sa olupinom (Šolta) na zajedničkom sudaru | Claude | — |

| # | ID | Predlog | Zašto | Dokaz | Status |
|---|---|---|---|---|---|
| 1 | AOS-PD-1 | Eksplozija: jedno pravilo sa dva oblika, tvrdi krug i opadanje (`blastDamage`), kao radijalna šteta u Unreal-u; poluprečnik i šteta su podaci oružja (granata, bomba, raketa), a igra drugačiju meru zadaje kao imenovani izuzetak | Računica postoji jednom, mere jednom po oružju, a igre se ne menjaju | [durability.js](../core/gameplay/durability.js) `blastDamage` i `hits`; kopije u šest igara (AOS-01, AOS-02) | ✅ vlasnik |
| 2 | AOS-PD-2 | Oružje nosi dva zvuka: tuđi pucanj (`rifle.mp3` za pušku) i igračev hitac, bliži i oštriji (`pucanj.mp3`, sada samo igrač u Beogradu i Neretvi) | Isti zvukovi kao sada, a jedan izvor | `scenes/belgrade/Main.js:70`, `scenes/neretva/Main.js:82`; `rifle.mp3` u `core/actor` | ✅ vlasnik |
| 3 | AOS-PD-3 | Gaženje vojnika vozilom: jedno zajedničko pravilo (blizina i najmanja brzina), mere igre kao imenovani izuzetak | Isto pravilo je napisano u dve igre; [VehicleCollisions](../core/gameplay/VehicleCollisions.js) računa samo sudar dva vozila sa masom i vojnika ne pokriva | `scenes/kraljevo/Main.js:335-337` (1.5 m, svaka brzina), `scenes/dalmatia/Main.js:52`, `:245-249` (2 m, od 5 km/h) | ✅ vlasnik |

**Obim.**
- Ulazi: pravilo, vrednost ili prikaz aktera koje igra piše sama, a pripada akteru: kopija istog pravila u više igara, podatak koji već postoji u deljenom izvoru i opšti akter koji živi u jednoj igri (ARHITEKTURA: opšta komponenta je zajednička i sa jednim korisnikom).
- Ne ulazi: izuzeci igara (vlasnik: dozvoljeni) — zdravlje dvoboja na Sremskom frontu, paljba Bf 109 u Trstu, Visu i Šolti, domet u Oštrelju i Drvaru, brzine Ratweek-a i slično ostaju u igri kao imenovane opcije; raspored, misije, ishodi, scenografija i raspored naleta (kada avioni dolaze je posao scene).
- Zajednički kod se menja tako da ostali korisnici rade isto; svaka izmena u `core/`, `core3d/`, `ui/` dobija unit test. Nijedan korak ne menja igru: iste vrednosti, isti izgled, isti redosled slučajnih izbora.

**Kako čitati.**
- **Gotovo za agenta:** korak je urađen kad su ispunjeni njegovi uslovi „Gotovo kad”; vlasnik gleda igre i katalog kad on to zatraži, linkovi idu tek tada.
- **Nastavak:** sledeći korak na vlasnikovo „dalje” ili „nastavi sam” ([rad agenata](DOCS.md#rad-agenata)).
- **Procena:** min / verovatno / max u satima rada agenta (`h`). Ukupno 45 / 80.5 / 129.5 h: važniji deo (koraci 1–19) 27 / 47.5 / 77.5 h, kasniji 18 / 33 / 52 h, plus uslovni AOS-16 (1.5 / 3 / 5 h). Jedna traka (Claude), koraci redom, pa je trajanje isto što i zbir.
- **Provera igre bez promene:** `npm test` (svi unit testovi, uključujući testove pogođenih igara) i `npm run lint`; gde se seli prikaz, snimak istog kadra pre i posle (`npm run probe … shot`) uz vlasnikovo odobrenje pregledača. Pre commita `npm run verify` po [commit-prep](../.agents/skills/commit-prep/SKILL.md).
- **Novi zajednički akter** dobija priču u [katalogu](KATALOG.md), a fajl izlazi iz spiska izuzetaka u [catalogCoverage.test.js](../tests/unit/catalogCoverage.test.js).

**Rizici.**
- Drugi agenti istovremeno menjaju iste fajlove (radno stablo ima mnogo necommitovanih izmena u `core/` i `core3d/`): pre svakog koraka pročitati tekuće stanje fajla, ne raditi preko tuđe izmene.
- Sitna razlika u računu (krug oko središta ili oko ivice tela, ravan xz ili xy) menja ko strada: svaka igra zadržava tačno svoj oblik kroz parametar, a test igre to potvrđuje.
- Unit test ne potvrđuje izgled; za preseljene prikaze dokaz je snimak pre i posle.

**2D vojnik spreda (FS).** Neretva i Beograd crtaju neprijatelje svojim vojnikom spreda (`FrontSoldier` + `FrontSoldierSprite`), a katalog iste likove sa oba pogleda prikazuje kao `SideSoldier` + `SideSoldierSprite`; zato ispravke paljbe, zvuka i plamena u igri ne važe u katalogu i obrnuto. Igre prelaze na vojnika iz kataloga, po uzoru na 3D igre: telo i prikaz iz zajedničkog koda, a igra dodaje samo upravljač i scenografiju.

- **Obim:** Ulazi: zajednički vojnik (`core/gameplay/bodies/soldiers/SideSoldier.js`, `core/actor/soldiers/SideSoldierSprite.js`), nov 2D upravljač paljbe ka posmatraču, prikaz otvora (rov, prozor) prenet iz Beograda u `core/actor/`, podaci atlasa spreda, priče kataloga za te likove, Neretva, Beograd, njihovi botovi i testovi, dokumenti. Ne ulazi: 3D igre i njihov `FrontSoldier` (Drvar, Oštrelj, `Miner`, `CoverFighter`, `CoverSoldierSprite`, `frontAnimation`), koji ostaju; nov art; promena težine igara. Zajednički kod se menja samo dodavanjem mogućnosti koje druge igre sa vojnikom iz profila ne uključuju; svaka izmena u `core/` dobija unit test, a druge igre sa `SideSoldier` proveravaju se svojim testovima i botom.
- **Uzor iz 3D igara.** Telo i model daje jedna fabrika (`core3d/actor/characters/makeCharacter.js:18-35`), katalog ih pravi bez upravljača (`catalog/stories/characters3d.js:121-133`), a igra dodaje upravljač: Crveni krst `makeCharacter` + `PursuitAI` (`scenes/crveni-krst/Main.js:135-141`), Drvar i Oštrelj `FrontSoldier` + `CoverFighter` (`scenes/drvar/Main.js:581-587`). `CoverFighter` (`core/gameplay/controllers/CoverFighter.js:28-49`) već radi ono što Neretva piše sama u `podizi`: diže vojnika nasumično, puca rafal zadatog trajanja i sklanja ga.

**Provere po talasima**
1. **Posle FS-04:** zajednički vojnik, upravljač, otvor i atlasi postoje sa unit testovima; `npm test` prolazi; igre još nepromenjene.
2. **Posle FS-07:** Neretva, Beograd i katalog koriste isti par tela i prikaza; botovi obe igre daju istu težinu kao pre (Neretva sporiji bot 10/10 i oko 0,79 zdravlja; Beograd brzi bot 30/30 i oko 0,73).
3. **Posle FS-09:** `FrontSoldierSprite` nema 2D korisnika i uklonjen je; dokumenti opisuju jednog 2D vojnika; vlasnik proverava igre i katalog u pregledaču.

**Rizici 2D vojnika**

| Rizik | Posledica | Mera |
|---|---|---|
| `standing` znači „ustao iz rova” u `FrontSoldier` (`FrontSoldier.js:154`), a „ne kleči” u `SideSoldier` (`SideSoldier.js:274`) | pogodak i bot Neretve gađaju skrivene vojnike | upravljač daje svoje `risen`; svi korisnici prelaze na njega u FS-05 i FS-06 |
| Zajednički prikaz hoda nalevo ogleda hod nadesno (`SideSoldierSprite.js:242`), a atlasi spreda imaju nacrtan `walkLeft` | puška pređe u drugu ruku pri hodu nalevo u Beogradu | zajednički prikaz pušta `walkLeft` kad ga atlas ima, a ogleda samo kad ga nema (vlasnik; FS-03) |
| Puška `SideSoldier` puca stvarnim ritmom oružja sa okvirom i punjenjem (`SideSoldier.js:21-24`, `:194-198`), a Beograd zadaje svoj ritam rafala (`frontEnemyKinds`) | druga težina Beograda | upravljač određuje trajanje rafala, a šteta po metku se podešava botom do iste težine |
| Veličina figure u rovu dolazi iz projekcije, ne iz `scale` (`FrontSoldierSprite.js:23`, `:53-55`) | pomeren ili pogrešno velik vojnik u daljem redu Neretve | test položaja iz `tests/unit/migration2d.test.js` prenosi se na nov prikaz; snimak uz vlasnikovo odobrenje |

<a id="fs-01"></a>
#### FS-01 · Upravljač paljbe ka posmatraču · 1 / 2 / 3 h · Claude
- **Šta:** nov `core/gameplay/controllers/ViewerFighter.js` za `SideSoldier` u igrama spreda, po uzoru na `CoverFighter`: sa verovatnoćom `rise` u sekundi diže skrivenog vojnika (`body.aiming = true`, prikaz crta pozu `aim`), posle `aimTime` ga pušta u `attack`, posle `rounds` metaka ili `burst` sekundi ga vraća u `idle`; svaki nov metak (`shotsFired`) skida cilju bez položaja štetu po pravilu `hitShare` i `harmAt` iz `FrontSoldier.js:12`, `:30-31`, koje se ne kopira nego uvozi; daje `risen` za pogodak i bot; mirni period (`calm`) i ponovno ustajanje ostaju igri. Puška tela bez letećih metaka (`bullets: false`, kao `catalog/stories/cetnici.js:52`).
- **Uzor:** `core/gameplay/controllers/CoverFighter.js:28-49` (diže, rafal, sklanja); `scenes/neretva/Main.js` `podizi` i `volleys` (pravila koja prelaze u upravljač).
- **Gotovo kad:** unit test pokazuje izlazak iz rova, nišanjenje `aimTime`, broj metaka, štetu po metku i povratak u `idle`, i da mrtav vojnik ne puca; `npm test` prolazi.
- **Zamke:** `SideSoldier` nema stanje `aim` i tiho ga odbija (`SideSoldier.js:303`), pa nišanjenje ide kroz `aiming`, koje prikaz već crta (`SideSoldierSprite.js:206`); prvi metak puške čeka napunjenost (`waits`, `SideSoldier.js:177`).

<a id="fs-02"></a>
#### FS-02 · Zajednički prikaz otvora · 0.5 / 1 / 1.5 h · Claude
- **Šta:** `scenes/belgrade/AmbushView.js` prelazi u `core/actor/OpeningView.js` (isto ponašanje: crta samo u otvoru, diže se za `riseTime`, `seen(x, y)`) i dobija spuštanje pri padu (`sink` za `frontSoldier.fallTime`, kao `FrontSoldierSprite.js:121-133`), da rov Neretve bude otvor, a ne deo figure ([ARHITEKTURA](ARHITEKTURA.md): scenografija nije deo figure). Beograd uvozi novi put; stari fajl se briše u Korpu.
- **Uzor:** `scenes/belgrade/AmbushView.js:6-52`; `FrontSoldierSprite.js:121-133` (spuštanje).
- **Gotovo kad:** unit test otvora (vidljivost, dizanje, spuštanje mrtvog) prolazi; `tests/unit/belgrade.test.js` prolazi bez izmene ponašanja.
- **Zamke:** Beograd čita `sunk`, `seen`, `opening` i `view.height` (`scenes/belgrade/Main.js:200-203`).

<a id="fs-03"></a>
#### FS-03 · Visina mete i hod nalevo u zajedničkom prikazu · 1 / 1.5 / 2 h · Claude
- **Šta:** `SideSoldierSprite` dobija `targetHeight` po `art.targetPixels` (klečeći mitraljezac pod oprtačem je niži dok miruje), preneto iz `FrontSoldierSprite.js:87-96`, i `leavesBody` po postojanju klipa `dead`. Hod nalevo pušta nacrtani `walkLeft` kad ga atlas ima, a ogleda hod nadesno samo kad ga nema (vlasnik); pogledi kataloga (`sentryViews`, `submachineViews`, `coveredGunnerViews`, `frontEnemyArt.js:210`, `:245`, `:278`) dobijaju i `walkLeft`.
- **Gotovo kad:** unit test visine mete za `coveredGunnerViews.front` u miru i paljbi i test da hod nalevo bira `walkLeft` kad postoji, a ogleda kad ga nema, prolaze; postojeći test kataloga `tests/unit/catalogStories.test.js:413` prolazi.
- **Zamke:** Beograd danas pada na `view.height` kad `targetHeight` nema (`scenes/belgrade/Main.js:356`, `:397`).

<a id="fs-04"></a>
#### FS-04 · Atlasi spreda spremni za zajednički prikaz · 1 / 2 / 3 h · Claude
- **Šta:** atlasi koje igre koriste a nemaju podatke zajedničkog prikaza (`bounds`, klip `aim`, `muzzle` u klipu `attack`, `parts` sa hodom): četnik Neretve `chetnikTrenchArt` (`core/actor/soldiers/frontStandingArt.js:20-34`) i lovački strelac `frontEnemyArt.rifleman` (`core/actor/soldiers/frontEnemyArt.js:49-`); mere se uzimaju iz slike, kao kod postojećih pogleda (`frontEnemyArt.js:212-223`). Četnik Neretve dobija priču u katalogu (sada je nema); lovački strelac prelazi u katalogu na `SideSoldier` sa oba pogleda.
- **Uzor:** `core/actor/advanceArt.js:101-122` (`combatViews`), `catalog/stories/belgrade.js:19-35`.
- **Gotovo kad:** priče `otpisani-strelac` i nova četnička imaju izbor pogleda, prolaze `tests/unit/catalogStories.test.js` i `catalogCoverage.test.js`, a test proverava `bounds`, `aim` i `muzzle` svakog atlasa koji Neretva i Beograd koriste.
- **Zamke:** `chetnikTrenchArt` je i osnova `catalog/stories/sajkacaIdleArt.js:19-33`; nove mere ne smeju da promene tu priču.

<a id="fs-05"></a>
#### FS-05 · Neretva na vojniku iz kataloga · 2 / 3 / 5 h · Claude
- **Šta:** svaki položaj u rovu je `SideSoldier` (vrsta pešadije bez klečanja, puška iz `art.firearm`, bez letećih metaka) + `SideSoldierSprite` sa atlasom iz kataloga (`germanTrenchViews.front`, `advanceGunnerViews.front`, četnik iz FS-04) u `OpeningView` rova, uz `ViewerFighter`; brišu se lokalne kopije atlasa (`germanGunner` sa `cover`, `muzzle`, `burstShotInterval`) i `podizi`/`volleys` prelaze na upravljač; pogodak (`proveriPogotke`) i bot (`scripts/bot/neretva.js:23-41`) koriste `risen`; zamena palog vojnika ostaje igri.
- **Uzor:** `catalog/stories/neretva.js:8-18` (isti vojnik u katalogu); FS-01, FS-02.
- **Gotovo kad:** `tests/unit/migration2d.test.js` (Neretva) prolazi sa testovima prevedenim na nov par, uključujući položaj figure u rovu i plamen; sporiji bot 10/10 sa zdravljem 0,79 ± 0,05, brzi 10/10.
- **Zamke:** `body.standing` (vidi rizike); Neretva menja `post.view.body` pri zameni (`scenes/neretva/Main.js:203`); dalji red je upola manji samo kroz projekciju.

<a id="fs-06"></a>
#### FS-06 · Beograd na vojniku iz kataloga · 2 / 3 / 5 h · Claude
- **Šta:** okupatori su `SideSoldier` + `SideSoldierSprite` sa pogledima iz kataloga (`sentryViews`, `submachineViews`, `coveredGunnerViews`, strelac iz FS-04, `germanTrenchViews.front` umesto `germanTrenchArt`), u `OpeningView` iz zaklona i prozora, uz `ViewerFighter`; prelaz ulice ide hodom tela po x (`SideSoldier.js:105-107`); šteta ostaje kroz `toughness.harm` igre; formula za Nemca sa puškom iz `occupierAt` prelazi u podešavanje upravljača.
- **Uzor:** `catalog/stories/belgrade.js:19-43`; FS-01 do FS-03.
- **Gotovo kad:** `tests/unit/belgrade.test.js` prolazi sa prevedenim testovima; brzi bot 30/30 sa zdravljem 0,73 ± 0,05.
- **Zamke:** provera visine cevi pokrivenog mitraljesca čita `coveredMachineGunner` (`scenes/belgrade/Main.js:194-196`); bot čita `occupiers[].view.view ?? view` (`scripts/bot/belgrade.js:27-28`).

<a id="fs-07"></a>
#### FS-07 · Katalog spreda samo kroz zajedničkog vojnika · 1 / 1.5 / 2 h · Claude
- **Šta:** preostali 2D pogledi spreda u katalogu koji koriste `FrontSoldier` + `FrontSoldierSprite` (`catalog/stories/cetnici.js:24-39`, `:67-68`) prelaze na `SideSoldier` + `SideSoldierSprite`; 3D priča `nemacki-vojnik-spreda` (`catalog/stories/drvar.js:46-60`) ostaje.
- **Gotovo kad:** `tests/unit/catalogStories.test.js` prolazi, sa proverama `:151` i `:234` prevedenim na zajednički prikaz; nijedna 2D priča ne uvozi `FrontSoldierSprite`.

<a id="fs-08"></a>
#### FS-08 · Uklanjanje starog 2D prikaza i dokumenti · 0.5 / 1 / 1.5 h · Claude
- **Šta:** `core/actor/soldiers/FrontSoldierSprite.js` i njegovi testovi idu u Korpu (`FrontSoldier` i `frontAnimation` ostaju za 3D); `germanTrenchArt` ostaje samo kao osnova pogleda; ažuriraju se [ARHITEKTURA](ARHITEKTURA.md) (jedan 2D vojnik, `hitShare` u upravljaču), [POJMOVNIK](POJMOVNIK.md) („vojnici spreda”), [IGRE](IGRE.md) i [KATALOG](KATALOG.md), i izuzeci u `tests/unit/catalogCoverage.test.js:21`.
- **Gotovo kad:** `grep FrontSoldierSprite` ne nalazi korisnike van istorije; `npm test` i `npm run lint` prolaze.

<a id="fs-09"></a>
#### FS-09 · Završna provera · 0.5 / 1 / 1.5 h · Claude
- **Šta:** ceo `npm test`, botovi Neretve i Beograda (oba igrača) i igara sa `SideSoldier` (Nemačko napredovanje, Krupanj, Franjo Kluz), poređeni sa vrednostima pre FS-01.
- **Gotovo kad:** svi testovi prolaze, botovi daju težinu u granicama iz FS-05 i FS-06, a vlasnik u pregledaču potvrđuje Neretvu, Beograd i katalog (smoke i snimci samo uz njegovo odobrenje).

<a id="aos-01"></a>
#### AOS-01 · Zajedničko pravilo eksplozije; 3D igre na njemu · 3 / 5 / 8 h · Claude

- **Šta:** u `core/gameplay/` jedan modul eksplozije (AOS-PD-1): od tačke, spiska tela, oružja i opcija `{ reach, plane, radius }` računa koga i koliko pogađa. Poluprečnik i šteta dolaze iz podataka oružja u `hits` ([durability.js](../core/gameplay/durability.js)); granata dobija poluprečnik štete 3 m, koji dele Kraljevo, Dalmacija, Oštrelj i Nemačko napredovanje, a igra sa drugom merom (bomba u Trstu 1.76 m, u Franji Kluzu 3.89 m, u Visu 10 m; raketa u Ratweek-u 3 m) zadaje je kao imenovani izuzetak `radius`. `grenade.radius` (.75 m, [Grenade.js](../core/gameplay/bodies/projectiles/Grenade.js)) je veličina tela granate; Krupanj ga koristi i kao domet štete, pa ga zadržava kao izuzetak. `reach` dodaje polovinu tela ili ništa, `plane` je `xz` ili `xy`, `falloff` koristi postojeći `blastDamage` (sa opcionim krajnjim dometom, Ratweek `6 × lethal`). Na njega prelaze Kraljevo (`burst`, tenk i ljudi 3 m), Dalmacija (oklopni automobil 3 m), Oštrelj (`blast`, 3 m; `pin` 2.5 m je zalegnuće, ne šteta, i ostaje), Nemačko napredovanje (pešadija 3 m), Ratweek i Vis (već na `blastDamage`, samo izbor tela).
- **Uzor:** [durability.js](../core/gameplay/durability.js) `blastDamage` i `hits`.
- **Gotovo kad:** unit test modula za oba oblika i obe ravni; u svakoj navedenoj igri ne postoji sopstveni krug udaljenosti za štetu (`grep hypot` u bloku eksplozije); `npm test` prolazi, uključujući `ratweekBlast`, `kraljevoAssault`, `durability`.
- **Zamke:** Jablanica bira žrtve kroz zidove i slučajno (`blastKill`) i ostaje izuzetak igre; kutija 2.5 × 1.5 m za tenk u Nemačkom napredovanju ostaje izuzetak; [TankGun](../core3d/physics/TankGun.js) ima linearno opadanje i bacanje tela, pa ostaje svoj.

<a id="aos-02"></a>
#### AOS-02 · 2D igre na pravilu eksplozije · 2 / 3 / 5 h · Claude

- **Šta:** Trst (bomba 1.76 m + pola tela, ravan xy), Franjo Kluz (`destroyAround`, 3.89 m + pola tela; ubijanje kao šteta veća od zdravlja), Krupanj (pola širine + `grenade.radius`) i Neretva (`bombHarm`) koriste modul iz AOS-01.
- **Gotovo kad:** isto kao AOS-01 za ove igre; `npm test` prolazi, uključujući `franjoKluz`, `neretvaAirAttack`.
- **Zamke:** Franjo Kluz sada postavlja `dead` bez štete; šteta mora biti dovoljna za svako telo u krugu, uključujući igračev avion na zemlji (`bombGround`). Molotov u Beogradu (2 m po ekranu), Rajlovcu (tačka u obrisu aviona) i krater u Ustanku ostaju pravila igre.

<a id="aos-18"></a>
#### AOS-18 · Zajedničko pravilo gaženja; Kraljevo i Dalmacija na njemu · 1 / 2 / 3 h · Claude

- **Šta:** u `core/gameplay/` jedno pravilo (AOS-PD-3): živ pešak bliže od `near` metara središtu vozila koje ide bar `speed` umire. Kraljevo (`scenes/kraljevo/Main.js:335-337`: tenk, 1.5 m, svaka brzina) i Dalmacija (`scenes/dalmatia/Main.js:52`, `:245-249`: oklopni automobil, 2 m, od 5 km/h) prelaze na njega; podrazumevana mera ide uz vozilo, a druga mera igre je imenovani izuzetak.
- **Gotovo kad:** unit test pravila (blizu i brzo umire, daleko ili sporo živi, mrtav se ne broji); u ovim igrama nema sopstvenog kruga gaženja; `kraljevoAssault`, `dalmatiaCar` prolaze.
- **Zamke:** brzina u Dalmaciji je u km/h (`vehicle.speed`), a u Kraljevu se ne proverava: jedinica ide uz pravilo, ne uz igru.

<a id="aos-03"></a>
#### AOS-03 · 2D efekti pogotka u zajednički kod · 3 / 5 / 7 h · Claude

- U `core/actor/effects/` prelaze [BattleFeedback](../scenes/trieste/BattleFeedback.js), [HitSparks](../scenes/vis/HitSparks.js) i trag čamca iz [WaterEffects](../scenes/solta/WaterEffects.js), sa pričama u katalogu.

<a id="aos-04"></a>
#### AOS-04 · 3D efekti, tragovi i granata u zajednički kod · 3 / 5 / 8 h · Claude

- U `core3d/` prelaze [Impacts](../scenes/ostrelj/Impacts.js), [Shell](../scenes/jablanica/Shell.js), [Tracers](../scenes/jablanica/Tracers.js) i [SmokeTrail](../scenes/jablanica/SmokeTrail.js); gde postojeći zajednički efekat izgleda isto, koristi se on.

<a id="aos-05"></a>
#### AOS-05 · Lik u prvom licu: jedan zajednički prikaz · 3 / 5 / 8 h · Claude

- **Šta:** [FighterAvatar](../scenes/rajlovac/FighterAvatar.js) i [PrisonerAvatar](../scenes/crveni-krst/PrisonerAvatar.js) dele kameru u kosti glave sa istim pomakom (napred .137, dole .034), `inPlace(clip)`, hvat i brzinu klipa prema udarcu. To ide u jedan prikaz u `core3d/actor/characters/`; razlike (više oružja i čučanj zarobljenika, skrivena glava borca) su opcije. [WeaponView](../scenes/drvar/WeaponView.js) Drvara je druga stvar (oružje preko ekrana) i prelazi u `core3d/actor/` kao zaseban prikaz.
- **Gotovo kad:** pomak oka i `inPlace` postoje samo u zajedničkom kodu; `fpsCamp`, `drvarWeapon`, `rajlovac` prolaze; unit test zajedničkog prikaza; snimak iz prvog lica pre i posle isti u Rajlovcu, Crvenom krstu i Drvaru.
- **Zamke:** `inPlace` zarobljenika uz to skida ruke u čučnju; to postaje opcija, ne gubi se.

<a id="aos-06"></a>
#### AOS-06 · Mere i brzina udarca 3D lika na jednom mestu · 1.5 / 3 / 5 h · Claude

- **Šta:** telo igrača i boraca 0.4 × 1.78 × 0.4 m piše se u Rajlovcu, Drvaru i Crvenom krstu; visina udarca .82 (Rajlovac, Drvar) i .89 (Crveni krst); `attack = .21` za automat u Oštrelju i Drvaru; vremena udarca po oružju u [CampWeapons](../scenes/crveni-krst/CampWeapons.js). Mere čoveka idu u jedan zajednički izvor uz [Character](../core3d/actor/characters/), vreme rafala automata uz oružje ([weaponModels](../core3d/actor/weaponModels.js) ili [Firearm](../core/gameplay/Firearm.js)); različite visine udarca ostaju imenovani izuzeci.
- **Gotovo kad:** brojevi 1.78 i .21 ne postoje u `scenes/`; unit test izvora; testovi Rajlovca, Drvara, Crvenog krsta i Oštrelja prolaze.
- **Zamke:** proveriti da li se vremena iz CampWeapons poklapaju sa brzinom paljbe iz `weaponStatistics`; ako ne, ostaju izuzetak igre, jer bi izvođenje promenilo igru.

<a id="aos-07"></a>
#### AOS-07 · Zvuk pucnja po oružju · 1.5 / 3 / 5 h · Claude

- **Šta:** svako oružje nosi svoj zvuk na jednom mestu, i za 2D i za 3D (puška, mozin i luger ga sada nemaju); igre ga čitaju umesto imena fajla (Jablanica, Drvar, Beograd, Neretva; top `cannon-shot.mp3` u Jablanici i Beogradu, `aircraft-gun.mp3` u Oštrelju). Uz tuđi pucanj oružje nosi i igračev hitac (AOS-PD-2): puška `pucanj.mp3`, koji Beograd i Neretva tada čitaju iz oružja.
- **Gotovo kad:** imena snimaka pucnja ne postoje u `scenes/`; `audioProfiles`, `ostreljSounds` prolaze; unit test da svako oružje ima zvuk.

<a id="aos-08"></a>
#### AOS-08 · Klipovi i odeća mimo knjige izgleda · 1.5 / 3 / 6 h · Claude

- **Šta:** sedenje (`Sitting Idle`) iz Bihaća i poze iz Oštrelja (`Yelling`, `Sitting Idle`, `Lying Idle` …) idu u zajedničke opise klipova uz [withClips](../core3d/actor/characters/withClips.js); opis civila iz [CivilianModel](../scenes/ratweek/CivilianModel.js) postaje zajednički lik; ležeći mrtav konj iz [HorseModel](../scenes/ratweek/HorseModel.js) ide u [Horse](../core3d/actor/animals/Horse.js). Proveriti odeću saboraca u Rajlovcu (`comradeLooks`) prema [knjizi izgleda](../core3d/actor/looks/lookBook.js).
- **Gotovo kad:** imena Mixamo klipova ne postoje u `scenes/`; priča u katalogu ima sedenje, poze, civila i palog konja; `withClips`, `ratweekCivilians`, `horse`, `catalogLookBook` prolaze.

<a id="aos-09"></a>
#### AOS-09 · Upravljač 2D vojnika na položaju (Trst, Franjo Kluz) · 1.5 / 3 / 5 h · Claude

- **Šta:** [Escort](../scenes/trieste/Escort.js) i [AirfieldGuard](../scenes/franjo-kluz/AirfieldGuard.js) ponavljaju isto: vojnik na mestu nišani 15 m ispred i puca dok traje opasnost, inače miruje; žena na stalnom mestu. To ide u upravljač u `core/gameplay/controllers/`, a znak opasnosti (`enemyInSight`, `underAttack`) igra daje. Trkač uz tenk, popuna palih i punilac ostaju pravila igara.
- **Gotovo kad:** `aimAt(body.ahead(15))` ne postoji u `scenes/`; unit test upravljača; `escortPilot`, `tankLevelFlow` prolaze.

<a id="aos-10"></a>
#### AOS-10 · Saputnik iz Crvenog krsta u zajednički upravljač · 3 / 6 / 10 h · Claude

- `CampCompanion` iz [EscapingPrisoners](../scenes/crveni-krst/EscapingPrisoners.js) prelazi u `core/gameplay/controllers/` kao saputnik; [Comrade](../scenes/rajlovac/Comrade.js) prelazi na njega samo ako se ponaša isto.

<a id="aos-11"></a>
#### AOS-11 · Vozila Beograda i bačeni Molotov u zajednički 2D kod · 3 / 5 / 7 h · Claude

- U `core/actor/` prelaze vozila Beograda ([CrossingTank](../scenes/belgrade/CrossingTank.js), [ReliefTank](../scenes/belgrade/ReliefTank.js), [CrossingArmoredCar](../scenes/belgrade/CrossingArmoredCar.js)) i [ThrownMolotov](../scenes/belgrade/ThrownMolotov.js), sa pričama u katalogu.

<a id="aos-12"></a>
#### AOS-12 · Nišandžija tenka iz Trsta u zajednički upravljač · 1.5 / 3 / 5 h · Claude

- [ColumnTank](../scenes/trieste/ColumnTank.js) (računar vozi i puca igračevim tenkom) prelazi u `core/gameplay/controllers/` uz `TankAI`.

<a id="aos-13"></a>
#### AOS-13 · Dim i zvuci voza u `Train` · 1.5 / 3 / 5 h · Claude

- Dim lokomotive i zvuci voza iz Oštrelja ([TrainSounds](../scenes/ostrelj/TrainSounds.js)) prelaze u [Train](../core3d/actor/derived/Train.js) kao opcija, isključena po pravilu.

<a id="aos-14"></a>
#### AOS-14 · Dalmacija: mase iz statistika, zvuk motora deljen · 1.5 / 3 / 5 h · Claude

- **Šta:** [convoy.js](../scenes/dalmatia/convoy.js) piše mase 5500 i 1160 kg koje već postoje u `data/modelStatistics.json` (`opel-blitz`, `kubelwagen`); čita ih odatle, a brzina i udar ostaju izuzetak igre. Zvuk motora po obrtajima iz [ArmoredCar](../scenes/dalmatia/ArmoredCar.js) prelazi u zajednički deo 3D vozila.
- **Gotovo kad:** mase ne postoje u `scenes/`; `dalmatiaConvoy`, `dalmatiaCar` prolaze; unit test zvuka motora.
- **Zamke:** model je `kubelwagen-2`, a ključ statistika `kubelwagen`.

<a id="aos-15"></a>
#### AOS-15 · Mali akteri jedne igre u zajednički kod · 3 / 6 / 10 h · Claude

- U zajednički kod prelaze [Lander](../scenes/moon-landing/Lander.js), [LiftPlatform](../scenes/avatar/LiftPlatform.js), [Mina](../scenes/krupanj/Mina.js), [MolotovView](../scenes/rajlovac/MolotovView.js) i sudarna kutija topa iz [kraljevo.js](../scenes/kraljevo/kraljevo.js).

<a id="aos-16"></a>
#### AOS-16 · Sudar čamca sa olupinom (Šolta) na zajedničkom sudaru · 1.5 / 3 / 5 h · uslovno · Claude

- Samo ako [wreckCollision](../scenes/solta/wreckCollision.js) daje isti dodir kao [core/collision](../core/collision/), Šolta prelazi na zajednički sudar; inače se seli kako jeste.

<a id="aos-17"></a>
#### AOS-17 · ARHITEKTURA i provera kataloga · 1 / 1.5 / 3 h · Claude

- **Šta:** u [ARHITEKTURA](ARHITEKTURA.md) jedno pravilo: igra ne piše vrednosti, klipove, zvuke ni pravila aktera, već ih bira i zadaje imenovani izuzetak; navesti nove zajedničke blokove (eksplozija, gaženje, prvo lice, zvuk po oružju, 2D vojnik spreda) kod postojećih opisa. Iz [catalogCoverage.test.js](../tests/unit/catalogCoverage.test.js) izbaciti izuzetke za preseljene fajlove.
- **Gotovo kad:** `npm run verify` prolazi (po vlasnikovom nalogu za commit).

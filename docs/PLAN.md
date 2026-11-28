# PLAN

Trajni spisak otvorenih poslova i ideja; završene stavke se uklanjaju, ovaj dokument ostaje.

**Status:** 📋 TODO · 🔄 In progress · ⛔ Blocked.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| | **[Art](#art)** | | | |
| 1 | [AR-P20](#ar-p20) | Precrtavanje i dopuna stanja 2D vojnika po prioritetu | Codex | 🔄 In progress |
| 2 | [AR-P21](#ar-p21) | Kritički pregled i popravka istorijskih uniformi svih nemačkih likova, 2D i 3D | Codex | 📋 TODO |
| | **[Igre i ideje](#igre)** | | | |
| 3 | [IG-18](#ig-18) | Otpisani kao arkadna pucačina kroz četiri beogradske ulice | Claude | 🔄 In progress |
| 4 | [IG-29](#ig-29) | Dovršiti logor Crveni krst u Escape Concentration Camp | Codex, Claude | 🔄 In progress |
| 5 | [CK-01](#ck-01) | Crveni krst: uskladiti vidljivog lika, telo i stopala | Claude | 🔄 In progress |
| 6 | [CK-02](#ck-02) | Crveni krst: prave animacije i prelazi | Claude | 🔄 In progress |
| 7 | [CK-06](#ck-06) | Crveni krst: zvuci po snegu i završna provera ambijenta | Claude | 🔄 In progress |
| 8 | [CK-07](#ck-07) | Crveni krst: pregled celog proboja i regresije | Claude | 📋 TODO |
| 9 | [IG-31](#ig-31) | Ratweek: proveriti brzinu prikaza terena u letu | Claude, Codex, vlasnik | 🔄 In progress |
| 10 | [IG-34](#ig-34) | Napraviti vernu scenu i igru opsade Kraljeva po dogovorenom scenariju | Vlasnik, Claude, Codex | 🔄 In progress |
| 11 | [IG-35](#ig-35) | Otkriti igre na telefonu posle merenja i optimizacije, kad su nivoi gotovi | Claude, vlasnik | 📋 TODO |
| 12 | [IG-38](#ig-38) | Ustanak: pogoci granate u strelca i zastavnika | Codex, Claude | 📋 TODO |
| 13 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |


## Održavanje plana

Ovo je spisak otvorenih poslova, bez istorije. Urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [KONTEKST](KONTEKST.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

<a id="vlasnik"></a>
## Art

<a id="ar-p20"></a>
### AR-P20 · Precrtavanje i dopuna stanja 2D vojnika

Redosled preostalih dorada, prvo sitni crteži kojima nedostaju osnovne radnje primerene ulozi. Mere su visine vidljive figure u izvornom crtežu.

| # | Vojnik / stavka kataloga | Frakcija | Razlog i sledeći zahvat | Status |
|---|---|---|---|---|
| 1 | [Četnik strelac](http://localhost:8080/pages/catalog.html#vojnici/cetnik-strelac), [jurišnik](http://localhost:8080/pages/catalog.html#vojnici/cetnik-jurisnik) i [mitraljezac](http://localhost:8080/pages/catalog.html#vojnici/cetnik-mitraljezac) | Četnici | 144 px. Dodati zaseban pogodak i proveriti detalje na standardnoj meri. | 📋 TODO |
| 2 | [Četnik spreda](http://localhost:8080/pages/catalog.html#vojnici/cetnik-u-rovu) | Četnici | 180 px. Proveriti kratak ciklus hoda i doslednost celog tela, zaklona i pada. | 📋 TODO |
| 3 | [Partizanski strelac iz Ustanka](http://localhost:8080/pages/catalog.html#vojnici/partizanski-strelac) | Partizani | Osnovni crtež je detaljan, pokreti koriste manje atlase. Ujednačiti izgled kroz sve radnje. | 📋 TODO |
| 4 | [Partizanska posada topa](http://localhost:8080/pages/catalog.html#vojnici/posada-topa) i [italijanska posada topa](http://localhost:8080/pages/catalog.html#vojnici/posada-topa-italijanska) | Partizani, Italijani | Detaljno mirovanje i manji crteži pada. Ujednačiti proporcije, kvalitet i tragove ranjavanja. | 📋 TODO |
| 5 | [Italijanski strelac](http://localhost:8080/pages/catalog.html#vojnici/italijanski-strelac) | Italijani | Mirovanje, napad, pogodak i pad postoje. Dodati hod za širu ponovnu upotrebu. | 📋 TODO |
| 6 | [Bombaš](http://localhost:8080/pages/catalog.html#vojnici/bombas) | Partizani | Oko 70 px, pogled odozgo. Radnje postoje. Proveriti čitljivost na kataloškom uvećanju pre odluke o precrtavanju. | 📋 TODO |
| 7 | [Nemački padobranac](http://localhost:8080/pages/catalog.html#vojnici/nemacki-padobranac) | Figura pod padobranom ima 180 px. Proveriti prelaz pri pogotku i sletanju i povezivanje s borcem na zemlji. | 📋 TODO |

Svaki nalaz pre dorade proveriti u kodu i atlasu; pravila veličine i ponovne upotrebe su u [ART](ART.md#razmera).

<a id="ar-p21"></a>
### AR-P21 · Istorijske uniforme svih nemačkih likova

**Codex · 📋 TODO.** Kritički pregledati sve nemačke 2D i 3D likove i njihove varijacije: aktivne aktere, kandidate, posade i pale borce. Prioritet su likovi u igrama i katalogu. Ranije prihvaćen crtež nije dokaz da je uniforma istorijski primerena.


- Za svaki izgled odrediti uniformu, rod, jedinicu ako je poznata, čin, period i godišnje doba prema [mapi uniformi](UNIFORME.md) i [sačuvanim online izvorima](references/ww2-yu/nemacke-uniforme/IZVORI.md). Proveriti kroj i siluetu, boju i šaru, kapu/šlem, oznake i opremu. Ne mešati Heer, Waffen-SS i Luftwaffe niti oficirski komplet koristiti kao vojnički; nepoznato ne popunjavati izmišljenom jedinicom ili oznakom.
- Popraviti izgled koji nema istorijski utemeljenu uniformu ili zbog odeće i opreme više liči na partizanskog kurira/drugu vojsku nego na nemačkog vojnika. Istorijski ispravne uniforme ostaviti. Novi ili dorađeni crtež zadržava [odobreni stil](ART.md#precrtavanje-uniformi), uz odgovarajuću prepoznatljivost regularne vojske.
- Preciznije preimenovati nemačke vojnike i njihove varijacije u katalogu prema potvrđenoj jedinici/rodu, naoružanju i uniformi. Naziv treba da razlikuje stvarne izglede i uloge; tačnu jedinicu i model oružja navesti samo kada su potvrđeni izvorom, inače koristiti širi tačan opis. Uskladiti naslov, nazive varijacija i opis; pri promeni adrese sačuvati postojeće veze ili ih ažurirati.
- Ispravke preneti kroz sve poze, stanja i varijacije koje dele isti komplet, pa povezati isti završni art u katalogu i svim igrama koje ga koriste. Za 3D precrtavanje menjati teksture na postojećoj geometriji prema odgovarajućoj art veštini.
- Završeno kada svaki nemački izgled ima proverenu istorijsku osnovu i zabeležen izvor, pogrešni kompleti su popravljeni, nazivi u katalogu odgovaraju jedinici/rodu, naoružanju i uniformi, a radnje i razmera ostaju ispravni. Dokaze čuvati u [TESTING](TESTING.md), nove reference dodavati postojećim unosima uniformi. Završene delove uklanjati iz preostalog popisa, a celu stavku iz plana kada pregled i popravke budu gotovi.

<a id="igre"></a>
## Igre i ideje

<a id="ig-18"></a>
### IG-18 · Otpisani kao arkadna pucačina

Odluke vlasnika i pravila igre su u [KONTEKST](KONTEKST.md#otpisani).

- [ ] Claude: pogledati u igri [T-34 Crvene armije](../scenes/otpisani/ReliefTank.js) (pucanje, eksplozije na Nemcima, prolaz) i doterati vreme dolaska.
- [ ] Claude: pogledati u igri pogodak [komandira u kupoli Panzera](../scenes/otpisani/CrossingTank.js) i završnu pozu preko ivice kupole dok tenk nastavlja da vozi.

<a id="ig-29"></a>
### IG-29 · Logor Crveni krst u Escape Concentration Camp

Okvir, saborci, stražari, raspored i pobeda su u [KONTEKST](KONTEKST.md#escape-concentration-camp), a umetnost u [ART](ART.md#crveni-krst-priprema-3d-ambijenta). Ostaje doterivanje kroz CK korake; pomeranje šake i nasumične poze nisu potvrda da je ceo pokret prirodan. Nove Mixamo klipove bira vlasnik, istog skeleta, bez kože, 30 fps i u mestu.

<a id="ck-01"></a>
#### CK-01 · Položaj i stopala · Claude

- [ ] U igri pogledati stopala pri prelazima čučanj–stav i uz prepreke.

<a id="ck-02"></a>
#### CK-02 · Animacije i prelazi · Claude

- [ ] Vizuelno proveriti mirovanja, osmatranje i prelaze sve trojice: 30 s čekanja i deset ponavljanja svakog prelaza, iz više uglova, bez skoka položaja i identičnog grupnog ritma; pogodak i smrt prekidaju čekanje i prelaz.
- [ ] Proveriti da li postojeće reakcije pokrivaju preživljen pogodak; tek ako ne pokrivaju, vlasnik bira „Crouching Hit Reaction“ ili sličan klip, a za velike okrete u mestu „Turn Left / Right In Place“.

<a id="ck-06"></a>
#### CK-06 · Ambijent i zvuk · Claude

- [ ] Zvuci napora prate radnju, uz razmak između glasova.
- [ ] U stvarnom rendereru proveriti početak, prolaze, dvorište i izlaz stojeći i u čučnju, uz čitljiv kontakt sa tlom, osvetljenost koja odgovara opažanju straže i cenu dve mape senki reflektora.

<a id="ck-07"></a>
#### CK-07 · Proboj kao celina · Claude

- [ ] Posle CK-01–06 pregledati jedan ceo proboj na nekoliko rasporeda: čekanje, hod, sprint, usko grlo, udaljena vatra, ranjavanje i smrt, pauza i novi ulazak; izmeriti FPS. Pobeda mora biti moguća bez ubijanja straže i bez svih saboraca. Završna poruka naglašava ubijene, a cilj je bekstvo: predlog novog teksta ide vlasniku.

<a id="ig-31"></a>
### IG-31 · Ratweek: teren duž pruge

Okvir i teren su u [KONTEKST](KONTEKST.md#ratweek).

- [ ] Proveriti brzinu prikaza u letu nakon [optimizacije terena](ART.md#ratweek--teren-iz-vazduha). Ako koči, zabeležiti deonicu i izmeriti FPS pre nove izmene.

<a id="ig-34"></a>
### IG-34 · Scenario opsade Kraljeva

Okvir, logika i izvori su u [KONTEKST](KONTEKST.md#demolish-barricades), a izgled grada u [istraživanju](ISTORIJA.md#kraljevo-oktobar-1941--polazište-za-izgled-opsade-kraljeva).

- [ ] [Dolina](../scenes/3d-tank/valley.js) treba da ima vidljive planinske padine, Ružića brdo iza tenka, Moravu uz drum, Ibar iza trga i niske terase sa obe strane prilaza; pogledati iz tenka u igri i doterati boje i visine.
- [ ] Codex: doraditi [sud na trgu](../scenes/3d-tank/kraljevo.js), naspram ulaza ulice: ukloniti italijanski natpis pozorišta i uskladiti zgradu sa međuratnom Srbijom (vlasnik, 2026-11-28).
- [ ] Težinu proboja sa 16 branilaca izmeriti [botom](#tz-01), kad bot dođe na red.

<a id="ig-35"></a>
### IG-35 · Igre na telefonu

Radi se na kraju, kad su nivoi gotovi. Na telefonu su sakrivene (`hide-on-mobile` u [index.html](../index.html)) Ustanak, Crveni krst, Aerodrom, Tenkići i Do Trsta. Pre svakog otključavanja izmeriti kadrove i broj poziva za crtanje u igri na usporenom procesoru (Chrome, 4× sporije).

- **Crveni krst i Aerodrom:** izmeriti; ako drže kadrove, otkriti ih na telefonu.
- **Tenkići:** i dvojica igraju na jednom telefonu, naizmenično istim komandama na dodir; proveriti da dugmad vode igrača koji je na potezu, pa otkriti oba načina.
- **Ustanak:** igra za dvojicu traži tastaturu; proveriti da li igra protiv računara ima sve komande na dodir, pa otkriti samo nju.
- **Do Trsta:** utvrditi zašto je sakrivena, pa rešiti uzrok.
- **Sve 3D igre:** na telefonu ograničiti gustinu piksela platna (na primer najviše 1.5), jer ekran od 3× crta devet puta više piksela.
- **2D igre:** pogledati svaku na telefonu i na širokom i visokom ekranu, sa manjim kadrom za telefon u igrama Do Trsta, Franjo Kluz i Neretva i užim bojištem Ustanka; vojnik ne sme biti manji od oko 30 px, a dugmad za dodir u donjim uglovima ne smeju pokrivati traženi deo (na višem ekranu Čamac pokazuje vodu van kanala).

<a id="ig-38"></a>
### IG-38 · Ustanak — pogoci u strelca i zastavnika

- [ ] U [Ustanku](../scenes/ustanak/Main.js) granata može da pogodi i ubije strelca ili zastavnika na obe strane. Pogibija svakog od njih nanosi malu jednokratnu štetu minobacaču njegove strane. Pobedu u rundi i dalje određuje uništenje minobacača.

<a id="tz-01"></a>
## TZ-01 · Merenje težine nivoa botom

Odloženo (vlasnik, 2026-11-28). Bot igra nivo stotinama puta kroz logiku igre, bez pregledača, sa dve-tri taktike prosečnog igrača, i vraća kratak zbir pobeda, vremena i gubitaka; nivo koji ispadne pretežak ili prelak dobija nove vrednosti i novo merenje. Igra se pokreće kao u unit testovima, sa `Math.random` sa semenom; zajednički tok nivoa i jedan ulaz po sceni prave se tek tada, koliko botu treba. Prvi nivo je [Kraljevo](#ig-34); pokretanje traži odobrenje vlasnika.

- [ ] Napisati bota i taktike za Kraljevo, pa za ostale igre.
- [ ] Uvesti podešavanje tri nivoa težine za sve igre (vlasnik, 2026-11-28): jedan modul sa tri nivoa kao množiocima štete, preciznosti i reakcije neprijatelja i zdravlja igrača, srednji je današnja igra, sačuvan u [podešavanjima](../ui/settings.js); svaka igra ga primenjuje na svoja tri-četiri mesta ([pravilo](ARHITEKTURA.md#obrasci-pri-nadogradnji)), a izbor na ekranu traži odobren tekst. Bot meri svaki nivo posebno.

## Ideje za kasnije

- **Rekviziti:** olupina poljskog topa kao zaseban rekvizit bojišta; nov efekat vode, jer je raniji proceduralni odbačen.
- **Čamac:** dodatni desanti na Brač, Mljet i Korčulu ([kontekst](KONTEKST.md#čamac)), uz istorijsku proveru.
- **Battle for Jablanica:** kampanja kroz Prozor, Ramu i Jablanicu, možda i zasedu kod Drežnice, sa kolonom kamiona koja se probija putem uz reku; svaka etapa sa svojim događajem ([istorijske granice](ISTORIJA.md#neretva-februar-1943--napadi-na-italijanske-garnizone-igra-battle-for-jablanica)).

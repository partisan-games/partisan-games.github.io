# PLAN

Trajni spisak otvorenih poslova i ideja; završene stavke se uklanjaju, ovaj dokument ostaje.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| | **[TODO](#todo)** | | | |
| 1 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |
| 2 | [IG-42](#ig-42) | Razraditi scenu Bihać Republic | Vlasnik, Claude | 📋 TODO |
| 3 | [IG-43](#ig-43) | Razraditi scenu Spomenici | Vlasnik, Claude | 📋 TODO |
| 4 | [IG-44](#ig-44) | Razraditi scenu physics-vehicle | Vlasnik, Claude | 📋 TODO |
| 5 | [AR-05](#ar-05) | Torbica preko ramena za 3D partizanke | Claude | 📋 TODO |
| 6 | [AR-07](#ar-07) | Pregled teksture strelca sa ševronom u katalogu | Codex | 📋 TODO |
| 7 | [AR-08](#ar-08) | Pregled Savine odeće sa naborima | Codex | 🔄 In progress |
| 8 | [AR-09](#ar-09) | Dorada geometrije i mat materijala Nikoletine | Claude, Vlasnik | 🔄 In progress |
| 9 | [AR-10](#ar-10) | Provera Mire po uzoru partizanke sa ilustracije | Vlasnik | 🔄 In progress |
| 10 | [IG-45](#ig-45) | Partizanke u svim nivoima sa partizanima, oko 20–25% boraca | Claude | 📋 TODO |
| 11 | [AR-11](#ar-11) | Varijacije uniformi Nemaca u raznim bojama, po istorijski mogućim | Vlasnik, Codex, Claude | 🔄 In progress |


## Održavanje plana

Ovo je spisak otvorenih poslova, bez istorije. Urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [KONTEKST](KONTEKST.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

<a id="todo"></a>
## TODO

<a id="tz-01"></a>
### TZ-01 · Merenje težine nivoa botom

Odloženo. Bot igra nivo stotinama puta kroz logiku igre, bez pregledača, sa dve-tri taktike prosečnog igrača, i vraća kratak zbir pobeda, vremena i gubitaka; nivo koji ispadne pretežak ili prelak dobija nove vrednosti i novo merenje. Igra se pokreće kao u unit testovima, sa `Math.random` sa semenom; zajednički tok nivoa i jedan ulaz po sceni prave se tek tada, koliko botu treba. Prvi nivo je [Kraljevo](KONTEKST.md#siege-of-kraljevo); pokretanje traži odobrenje vlasnika.

- [ ] Napisati bota i taktike za Kraljevo, pa za ostale igre.
- [ ] Uvesti podešavanje tri nivoa težine za sve igre: jedan modul sa tri nivoa kao množiocima štete, preciznosti i reakcije neprijatelja i zdravlja igrača, srednji je današnja igra, sačuvan u [podešavanjima](../ui/settings.js); svaka igra ga primenjuje na svoja tri-četiri mesta ([pravilo](ARHITEKTURA.md#obrasci-pri-nadogradnji)), a izbor na ekranu traži odobren tekst. Bot meri svaki nivo posebno.

<a id="ig-42"></a>
### IG-42 · Scena Bihać Republic

Scena iz grupe Others na naslovnoj ([scena](../scenes/bihac/), [kontekst](KONTEKST.md#bihać-republic)); obim dorade dogovara vlasnik.

<a id="ig-43"></a>
### IG-43 · Scena Spomenici

Scena iz grupe Others na naslovnoj ([scena](../scenes/spomeniks/)); obim dorade dogovara vlasnik.

<a id="ig-44"></a>
### IG-44 · Scena physics-vehicle

Scena iz grupe Others na naslovnoj ([scena](../scenes/physics-vehicle/)); ime i obim dorade su otvoreni.

<a id="ar-05"></a>
### AR-05 · Torbica preko ramena za 3D partizanke

[3D partizanke](../core3d/actor/derived/ww2/PartisanWomen.js) dobijaju platnenu torbicu na kaišu preko ramena, kao borkinje na [fotografiji Četvrte proleterske](references/ww2-yu/partizanke/README.md#glavni-uzor). Na teksturi ne može, jer leva i desna strana tela dele iste piksele, pa treba low poly 3D model torbice.

- [ ] Torbica napravljena i proverena izbliza sa četiri strane u katalogu.

<a id="ar-07"></a>
### AR-07 · Pregled teksture strelca sa ševronom

Nacrtana [Pixel art tekstura](../assets/models/character/soldier/german-lowpoly/pixel-art/uniform.webp) je u [Strelac · Pixel art](http://localhost:8080/pages/catalog.html#3d/vojnici/nemci/strelac/pixel-art); [metapodaci](../assets/models/character/soldier/german-lowpoly/pixel-art/generation.json) i [Blender pregled](../assets/models/character/soldier/german-lowpoly/pixel-art/preview.webp) stoje uz art.

- [ ] Posle dozvole za browser pregledati art u katalogu spreda, sa strane i otpozadi, izbliza i u normalnoj veličini; proveriti šavove u mirovanju i pokretu, ševron samo na levoj nadlaktici, ovalnu lovačku oznaku samo na desnoj i povratak na izvorni izgled.

<a id="ar-08"></a>
### AR-08 · Pregled Savine odeće sa naborima

[Sava · Pixel art](http://localhost:8080/pages/catalog.html#3d/vojnici/partizani/sava/pixel-art) i [braon izgled](http://localhost:8080/pages/catalog.html#3d/vojnici/partizani/sava/braon-bluza-pixel-art) imaju docrtan zatvoreni panel leđa na ispravljenom UV rasporedu. Izvor, oba prompta, precizna maska, ponovljiva priprema i provere sačuvani su u odeljku `backPanel` u [metapodacima](../assets/images/sources/partizani/savo-pixel-art/generation.json); [pregled obe boje](../assets/images/sources/partizani/savo-pixel-art/back-panel-preview.webp) napravljen je u Blenderu spreda, sa strane, otpozadi i izbliza. Pikseli van panela su nepromenjeni, a postojeće mape ostaju osnova za ponovljivu pripremu.

- [ ] Posle dozvole za browser proveriti nabore i šavove izbliza i u pokretu u katalogu, posebno zatvoreni panel leđa pri hodu i čučnju, izgled kape i prelaz na braon varijantu; browser nije pokrenut prema [DOCS-u](DOCS.md).

<a id="ar-09"></a>
### AR-09 · Dorada geometrije i mat materijala Nikoletine

[Nikoletina · Siva · Pixel art](http://localhost:8080/pages/catalog.html#3d/vojnici/partizani/nikoletina/siva-pixel-art), po izboru vlasnika, dobio je novu sivu bluzu i kapu, tamne pantalone i malu trobojku ispod postojeće petokrake. Sačuvani su model, lice i postojeći kroj; to je varijacija prema bojama [uzora](references/ww2-yu/partizanske-uniforme/uniforme1.jpg), a ne novi model njegovog kaputa i triglavke. Oznake na tabli su različiti činovi i odlikovanje, pa nisu prenete kao jedan komplet ([tumačenje izvora](references/ww2-yu/partizanske-uniforme/README.md)). [Tekstura](../assets/models/character/soldier/soviet-partisan/nikoletina-grey-pixel-art.webp), izvori, promptovi i maske u odeljku `greyVariation` [metapodataka](../assets/images/sources/partizani/nikoletina-pixel-art/generation.json), i [Blender pregled](../assets/images/sources/partizani/nikoletina-pixel-art/grey-uniform-preview.webp) sa četiri strane i izbliza su pripremljeni; resursi se učitavaju preko lokalnog servera.

Vlasnikov nalaz: geometrija je previše prosta, a materijal previše svetli i ne deluje mat.

- [ ] **Claude:** pregledati geometriju i normale [modela](../assets/models/character/soldier/soviet-partisan/model.fbx), posebno lice i prelaze površina, i pripremiti predlog dorade koja ublažava previše grube oblike. Sačuvati UV raspored, kostur i animacije; izbor drugog modela dogovoriti sa vlasnikom.
- [ ] **Claude:** proveriti stvarni materijal sive varijacije u [registraciji kataloga](../catalog/stories/characters3d.js), [izgledu](../core3d/actor/derived/ww2/nikoletinaLook.js) i svetlu kataloga. Ispraviti preveliku svetlinu i sjaj tako da tkanina deluje mat; uporediti pre/posle pod istim svetlom i proveriti ostale izglede istog modela.
- [ ] **Vlasnik:** završni vizuelni pregled u katalogu, sa četiri strane i u pokretu: geometrija lica, mat izgled tkanine, šavovi, oznaka kape, oči, promena oružja i povratak na prethodne izglede. Vlasnik preuzima vizuelne provere; Codex ne pokreće browser. Dosadašnji [Blender pregled](../assets/images/sources/partizani/nikoletina-pixel-art/cheek-cleanup-preview.webp) nije potvrda da su ovi nalazi rešeni.

<a id="ar-10"></a>
### AR-10 · Provera Mire po uzoru partizanke sa ilustracije

[Mira](http://localhost:8080/pages/catalog.html#3d/vojnici/partizani/mira) je urađena po partizanki desno na [ilustraciji](references/ww2-yu/partizanske-uniforme/uniforme5.jpg) (vlasnik, 2. 12. 2026): futrola, bela majica, džepovi i dugmad, bele čarape, cokule i lice.

- [ ] Vlasnik proverava novi pogodak (`Rifle Hit Flinch`), jer je stari sa MP40 delovao neprirodno.
- [ ] Sve provereno izbliza sa četiri strane u katalogu.

<a id="ig-45"></a>
### IG-45 · Partizanke u nivoima

U svakom nivou u kom se bore partizani oko 20–25% boraca su žene (vlasnik, 2. 12. 2026); u 3D nivoima to su [3D partizanke](../core3d/actor/derived/ww2/PartisanWomen.js).

- [ ] Popisati nivoe sa partizanima i koliko boraca ima svaki.
- [ ] Partizanke uvedene u svaki od njih, sa oružjem koje nose njihovi drugovi u tom nivou.

<a id="ar-11"></a>
### AR-11 · Varijacije uniformi Nemaca

Nemački likovi dobijaju varijacije uniformi u raznim bojama, ali samo one koje su istorijski moguće za svakog od njih (vlasnik, 2. 12. 2026), po [mapi uniformi](UNIFORME.md). Pešadijski strelac i SS vojnik već imaju feldgrau.

- [ ] **Vlasnik:** pregledati [Smeđemaslinastu varijaciju Pešadijskog strelca](http://localhost:8080/pages/catalog.html#3d/vojnici/nemci/pesadijski-strelac/smedjemaslinasta) u katalogu. Tkanina je lokalno prebačena u smeđemaslinastu paletu, a po zahtevu vlasnika docrtana je kratka tamnosmeđa kosa koja razlikuje varijaciju prema [pravilu arta](ART.md). [Priprema boje](../assets/images/sources/nemci/german-soldier-pixel-art/brown-olive-local.json), [izvor i prompt za kosu](../assets/images/sources/nemci/german-soldier-pixel-art/hair-generation.json) i [pregled glave sa četiri strane](../assets/images/sources/nemci/german-soldier-pixel-art/hair-preview.webp) su sačuvani. Proveriti kosu uz uši, kapu i potiljak u pokretu; izvorna feldgrau tekstura je sačuvana.
  Docrtano je i zrelije lice sa pretećim izrazom: [izvor, promptovi i projekcija](../assets/images/sources/nemci/german-soldier-pixel-art/face-stern-generation.json), [pregled spreda i sa strane](../assets/images/sources/nemci/german-soldier-pixel-art/face-stern-fixed-preview.webp). Vlasnik proverava i oči, usta i prelaz teksture ka profilima; postojeća geometrija glave ograničava oblik lica.
- [ ] Vlasnik bira naredne varijacije sa spiska ispod.
- [ ] Odabrane varijacije napravljene i proverene u katalogu.

Predlozi, po izgledu lika u katalogu (SD agent je u civilnom odelu, pa nema varijacija); boja se menja samo na teksturi, kroj ostaje kakav je na modelu:

| Lik | Sada | Istorijski moguće varijacije |
|---|---|---|
| Pešadijski strelac | feldgrau i plava, brdska kapa | 1. Kasnoratna smeđemaslinasta (1944–1945). 2. Svetla [tropska](UNIFORME.md#uniforme-pojedinih-jedinica), kao 92. grenadirski puk u Jugoslaviji. |
| SS vojnik (mitraljezac) | crna i feldgrau, SS rune | 1. [Maskirna bluza](UNIFORME.md#maskirne-uniforme-i-navlake) preko feldgrau pantalona, kao Prinz Eugen 1942–1943. 2. [Bela zimska navlaka](UNIFORME.md#zimske-uniforme-i-šinjeli), samo za nivo sa snegom. |
| Strelac (lovac) | feldgrau, lovačka oznaka | 1. [Letnji komplet lovaca](UNIFORME.md#letnje-uniforme), svetliji, kao 118. lovačka divizija u Kotoru 1943. 2. Maskirna bluza preko feldgrau pantalona. 3. [Bela zimska navlaka](UNIFORME.md#zimske-uniforme-i-šinjeli), samo za nivo sa snegom. |
| SS oficir | crni kožni mantil, kapa sa štitnikom | 1. Feldgrau šinjel oficira Waffen-SS. 2. Sivozeleni kožni mantil, kakve su oficiri nosili uz crne. |
| SS strelac | sivi dugi šinjel, šlem | 1. Feldgrau šinjel, zeleniji od sadašnjeg. 2. [Bela zimska navlaka](UNIFORME.md#zimske-uniforme-i-šinjeli) preko šinjela, samo za nivo sa snegom. |

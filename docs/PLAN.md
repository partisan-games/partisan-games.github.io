# PLAN

Trajni spisak otvorenih poslova i ideja; završene stavke se uklanjaju, ovaj dokument ostaje.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| | **[TODO](#todo)** | | | |
| 1 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |
| 2 | [IG-42](#ig-42) | Razraditi scenu Bihać Republic | Vlasnik, Claude | 📋 TODO |
| 3 | [IG-43](#ig-43) | Razraditi scenu Spomenici | Vlasnik, Claude | 📋 TODO |
| 4 | [IG-44](#ig-44) | Razraditi scenu physics-vehicle | Vlasnik, Claude | 📋 TODO |
| 5 | [AR-05](#ar-05) | Kaiš, bombe i torbica za 3D partizanke | Claude | 📋 TODO |
| 6 | [AR-06](#ar-06) | Ranac SS vojnika za jednog 3D partizana ili partizanku | Vlasnik, Claude | 📋 TODO |
| 7 | [AR-07](#ar-07) | Pregled teksture strelca sa ševronom u katalogu | Codex | 📋 TODO |
| 8 | [AR-08](#ar-08) | UV leđa i pregled nabora na Savinoj odeći | Claude, Codex | 🔄 In progress |
| 9 | [AR-09](#ar-09) | Siva uniforma slovenačkog partizana za jednog 3D partizana | Vlasnik, Claude | 📋 TODO |
| 10 | [AR-10](#ar-10) | Mira po uzoru partizanke sa ilustracije: futrola, bela majica, dugmad i džepovi, bele čarape | Claude, Codex | 🔄 In progress |
| 11 | [OR-02](#or-02) | Mirino pucanje iz MP40, napravljeno od njenog stava | Claude | 🔄 In progress |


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
### AR-05 · Kaiš, bombe i torbica za 3D partizanke

Završni detalj za [3D partizanke](../core3d/actor/derived/ww2/PartisanWomen.js): Milka, Danica i Jela nose bombe za kaišem ([BeltGrenade](../core3d/actor/derived/ww2/BeltGrenade.js)), raspoređene drugačije kod svake; Zora i Mira su bez njih.

- [x] Kaiš na teksturi i bombe za kaišem, proverene izbliza sa četiri strane u katalogu.
- [ ] Platnena torbica na kaišu preko ramena, kao kod borkinja na [fotografiji Četvrte proleterske](references/ww2-yu/partizanke/README.md#glavni-uzor): na teksturi ne može, jer leva i desna strana tela dele iste piksele, pa treba low poly 3D model torbice.

<a id="ar-06"></a>
### AR-06 · Ranac SS vojnika za 3D partizana

Ranac [SS vojnika](../core3d/actor/derived/ww2/GermanMachineGunner.js) iz kataloga, sa urolanim šatorskim krilom i torbicom za hleb, kao zaplenjena oprema na leđima jednog 3D partizana ili partizanke. Izdvaja se iz njegovog modela kao zaseban low poly predmet, kao Kočina kapa ([PartisanCap](../core3d/actor/derived/ww2/PartisanCap.js)), bez nemačke kutije za gas-masku, i pomera se sa trupom.

- [ ] Ranac izdvojen iz modela SS vojnika i obučen u katalogu, prvo na probu kod nekoliko partizana i partizanki.
- [ ] Vlasnik bira kome najviše odgovara; ranac ostaje samo kod njega.

<a id="ar-07"></a>
### AR-07 · Pregled teksture strelca sa ševronom

Nacrtana [Pixel art tekstura](../assets/models/character/soldier/german-lowpoly/pixel-art/uniform.webp) povezana je kroz postojeće mogućnosti [kataloške registracije](../catalog/stories/characters3d.js) u [Strelac · Pixel art](http://127.0.0.1:8080/pages/catalog.html#3d/vojnici/nemci/strelac/pixel-art). Izvorni izgled ostaje dostupan; [metapodaci](../assets/models/character/soldier/german-lowpoly/pixel-art/generation.json) i [Blender pregled](../assets/models/character/soldier/german-lowpoly/pixel-art/preview.webp) stoje uz art. Browser nije pokrenut: potrebna je dozvola vlasnika prema [DOCS-u](DOCS.md).

- [ ] Posle dozvole pregledati isti art u katalogu spreda, sa strane i otpozadi, izbliza i u normalnoj veličini; proveriti šavove u mirovanju i pokretu, ševron samo na levoj nadlaktici, ovalnu lovačku oznaku samo na desnoj i povratak na izvorni izgled.

<a id="ar-08"></a>
### AR-08 · UV leđa i pregled Savine odeće sa naborima

[Sava · Pixel art](http://127.0.0.1:8080/pages/catalog.html#3d/vojnici/partizani/sava/pixel-art) koristi nove mape `uniform-folds.webp` i `trousers-folds.webp` u [folderu tekstura](../assets/models/character/soldier/partisan-lowpoly/savo-pixel-art/). Izvor, prompt, maske i priprema su u [metapodacima](../assets/images/sources/partizani/savo-pixel-art/generation.json#clothingFolds), a [poređenje pre/posle](../assets/images/sources/partizani/savo-pixel-art/clothing-folds-comparison.webp) i [prednji/zadnji pregled](../assets/images/sources/partizani/savo-pixel-art/clothing-folds-preview.webp) napravljeni su u Blenderu na postojećem kataloškom obliku bluze. Izvorni model, lice, kapa, obuća i ostali izgledi su sačuvani. Postojeći zatvoreni panel kod potiljka ima UV sveden na jednu tačku; njegova boja je sačuvana.

- [x] **Claude:** u [savoBlouse.js](../core3d/actor/derived/ww2/savoBlouse.js) ukloniti svođenje UV koordinata svih `blouseSeam` vrhova i `backCenter` na `(0.5, 0.5)`. Cilj je da zatvoreni deo na mestu kapuljače prima nacrtane senke i nabore preko cele površine. Dodeliti nedegenerisan UV raspored usklađen sa `uniform-folds.webp`, uz kontinuitet šavova i proveru zajedničkih vrhova susednih površina; sačuvati siluetu, položaje vrhova, kostur, animacije i broj materijala. Proveriti i braon izgled koji koristi istu funkciju.
- [x] **Claude:** ciljanom proverom potvrditi nenultu UV površinu novih trouglova, validne koordinate i nepromenjenu geometriju/kostur; ne pokretati velike serije ili browser bez dozvole iz [DOCS-a](DOCS.md).
- [ ] **Codex:** posle UV ispravke uskladiti zaštitnu masku i pripremu teksture u [metapodacima](../assets/images/sources/partizani/savo-pixel-art/generation.json#clothingFolds), koja trenutno čuva ravnu boju oko `(128, 128)`, i proveriti izgled nacrtanih nabora na novom rasporedu. Zatvoreni deo leđa sada uzima teksturu iz otvora koji je kapuljača ostavila: na mapama od 256 px to je ravan deo otprilike od piksela (18, 7) do (62, 41), oivičen tkaninom oko njega, u [uniform-folds.webp](../assets/models/character/soldier/partisan-lowpoly/savo-pixel-art/uniform-folds.webp) i [uniform-brown.webp](../assets/models/character/soldier/partisan-lowpoly/savo-pixel-art/uniform-brown.webp). Tamo nacrtati nastavak leđa i okovratnika, sa naborima i senkama kao na ostatku leđa i bez vidljivog šava na ivici; ostali pikseli se ne menjaju.
- [ ] Posle dozvole za browser proveriti nabore i šavove izbliza i u pokretu u katalogu, posebno zatvoreni panel leđa pri hodu i čučnju, izgled kape i prelaz na braon varijantu; browser nije pokrenut prema [DOCS-u](DOCS.md).

<a id="ar-09"></a>
### AR-09 · Siva uniforma slovenačkog partizana

Nijedan 3D partizan nema sivu uniformu sa [ilustracije slovenačkog partizana 1942](references/ww2-yu/partizanske-uniforme/uniforme1.jpg), pa jedan dobija celu kombinaciju: sivu bluzu sa kragnom, titovku sa crvenom zvezdom, tamne pantalone, opasač sa kožnim fišeklijama, kaiš preko ramena i duboke cipele, uz prišivke sa slike (trobojka sa zvezdom, oznake čina, plavi štitnik sa zvezdom).

- [ ] Vlasnik bira lika koji je dobija.
- [ ] Uniforma preneta na njegovu teksturu i model, proverena izbliza sa četiri strane u katalogu.

<a id="ar-10"></a>
### AR-10 · Mira po uzoru partizanke sa ilustracije

Uzor za [Miru](../core3d/actor/derived/ww2/PartisanWomen.js) je partizanka desno na [ilustraciji](references/ww2-yu/partizanske-uniforme/uniforme5.jpg) (vlasnik, 2. 12. 2026).

- [x] Futrola za pištolj kakvu ima Koča, kao zaseban low poly predmet koji se pomera sa kukovima ([PistolHolster](../core3d/actor/derived/ww2/PistolHolster.js)); bez opasača, koji na teksturi ružno izgleda.
- [x] Bela lanena majica ispod sakoa umesto crne, na teksturi.
- [x] Gornji i donji džepovi sa preklopom i dugmetom, kao na uzoru.
- [x] Bele vunene čarape do kolena, uže pri dnu, i čakšire skupljene ispod kolena.
- [x] Crne vojničke cokule umesto ženskih cipela.
- [x] Codex precrtao džepove i dugmad za oba sakoa prema uzoru: [braon pantalone](../assets/models/character/soldier/woman-suit/braon-pantalone-4-art.webp), [teget pantalone](../assets/models/character/soldier/woman-suit/teget-pantalone-4-art.webp). Zaštićeni su ostali pikseli odeće; nove WebP putanje povezane su samo kroz podatke kataloga.
- [x] Codex precrtao [zajedničko lice i kosu](../assets/models/character/soldier/woman-suit/mira-head.webp) za oba izgleda, prema licu desne partizanke. Materijali lica i kose su 5, 8 i 10; stare mape `-2.jpg` ostaju na cipelama i beloj majici. Izvornik ugrađene mape kože čuva prirodan vrat, bez belih površina majice; poreklo, promptovi i maske su u [metapodacima](../assets/images/sources/partizani/mira-pixel-art/generation.json).
- [ ] **Claude:** u [prepare-partisan-women.py](../scripts/prepare-partisan-women.py) ukloniti proceduralno crtanje džepova za `woman-suit` (`MODELS['woman-suit']['pockets']` / `sew_pockets`) i očuvati autorske mape `*-4-art.webp` i `mira-head.webp` pri ponovnoj pripremi. Skripta trenutno piše JPG fajlove, pa nove zasebne WebP mape ostaju zaštićene. Uskladiti povezivanje autorskog lica sa materijalima 5/8/10 ako se izgled prenosi iz kataloga u zajednički opis; koža lica nije materijal cipela 2. Proveriti ponovno pripremanje bez gubitka novog arta, bele majice, čarapa i cokula.
- [ ] Sve provereno izbliza sa četiri strane u katalogu.

<a id="or-02"></a>
### OR-02 · Mirino pucanje iz MP40

[Mira](../core3d/actor/derived/ww2/PartisanWomen.js) stoji u svom stavu `Woman Idle`, a puca pokretom puške, pa joj napad ne liči na stav. Mixamo nema pucanje iz MP40, pa se pravi kao rafal mitraljeza ([burstClip](../core3d/actor/characters/burstClip.js)): njen stav, zadržan u mestu, protresen trzajem svakog metka duž cevi.

- [x] Rafal MP40 napravljen od Mirinog stava, istom tehnikom kao rafal mitraljeza, sa trzajem i brzinom paljbe MP40.
- [ ] Provereno izbliza u katalogu, stojeći i u pokretu.

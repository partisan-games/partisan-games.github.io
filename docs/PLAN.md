# PLAN

Trajni spisak otvorenih poslova i ideja, bez istorije: urađena stavka se briše, a trajne odluke idu u matični dokument ([DOCS](DOCS.md), [ART](ART.md), [KONTEKST](KONTEKST.md), [ARHITEKTURA](ARHITEKTURA.md), [TESTING](TESTING.md)); ID-jevi se ne koriste ponovo.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| | **[TODO](#todo)** | | | |
| 1 | [AR-27](#ar-27) | Nova slika Panzera III, ako Dunkelgrau ne bude dovoljan | Codex, Claude | 📋 TODO |
| 2 | [AR-26](#ar-26) | Oznake na teksturama Panthera i Renaulta FT; nemački i ustanički Hotchkiss | Codex, Claude | 📋 TODO |
| 3 | [IG-47](#ig-47) | Oštrelj: posle ukrcavanja igrač je mitraljezac na vozu, do cilja | Vlasnik, Claude | 📋 TODO |
| 4 | [IG-42](#ig-42) | Razraditi scenu Bihać Republic | Vlasnik, Claude | 📋 TODO |
| 5 | [IG-43](#ig-43) | Razraditi scenu Spomenici | Vlasnik, Claude | 📋 TODO |
| 6 | [IG-44](#ig-44) | Razraditi scenu physics-vehicle | Vlasnik, Claude | 📋 TODO |
| 7 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |
| 8 | [AR-31](#ar-31) | Pop Vlado precrtan po uzoru, Vladi Zečeviću | Codex, Claude | 📋 TODO |
| 9 | [AR-32](#ar-32) | Ju 88 precrtan, oštrije slike | Codex, Claude | 📋 TODO |
| 10 | [AR-33](#ar-33) | Bar dva lica za svakog 3D vojnika | Codex, Claude | 📋 TODO |
| 11 | [AR-34](#ar-34) | Probni 2D sprajtovi od 3D vojnika | Claude | 📋 TODO |
| 12 | [AR-35](#ar-35) | Možda: maršal Tito kao varijacija SS oficira | Codex, Claude | 📋 TODO |
| 13 | [IG-50](#ig-50) | Prirodni nivoi: lica se ne ponavljaju, iste animacije ne kreću zajedno | Claude | 📋 TODO |

<a id="todo"></a>
## TODO

<a id="ar-27"></a>
### AR-27 · Slika Panzera III

[Panzer III](../assets/models/tank/panzer-III-detailed/README.md) je prebojen u Dunkelgrau ([skripta za farbanje](../scripts/paint-vehicles.py)), ali su mu gusenice i dalje razmazane pruge, jer je njihov deo slike razvučen po razvijanju modela (vlasnik, 3. 12. 2026).

- [ ] Ako tenk i dalje izgleda slabo, nova slika od Codexa, po postojećem razvijanju modela.

<a id="ar-26"></a>
### AR-26 · Oznake na 3D vozilima

Vozila nose oznake vojske po [pravilu oznaka](ART.md#3d); GLB oklopna vozila ih već imaju.

- [ ] Codex crta oznake vojske i perioda pravo na teksturu [Panthera](../assets/models/tank/panther-a/model.fbx) (deo slike tela u `panther-atlas.webp`, mesto na delu boka koji je poseban za levu i desnu stranu, oko 70%) i [Renaulta FT](../assets/models/tank/renault-ft/README.md) ([renault-ft-base.webp](../assets/images/textures/vehicles/renault-ft-base.webp)) (vlasnik, 4. 12. 2026).
- [ ] Codex crta dve nove teksture [Hotchkissa H35](../assets/models/tank/hotchkiss-h35.glb), umesto francuskih oznaka (zastava i broj 40144 spreda, broj 30 na kupoli): nemačku, kakav su ga Nemci koristili u Jugoslaviji, i ustaničku, odnosno partizansku, za tenk ustanika u [Kraljevu](KONTEKST.md#siege-of-kraljevo), po [fotografijama ustaničkog tenka](references/ww2-yu/ustanicki-tenk/README.md): jednobojan, bez kamuflaže i jasnih oznaka (vlasnik, 4. 12. 2026). Obe idu u katalog kao izgledi tenka, a ustanička u Kraljevo.

<a id="ig-47"></a>
### IG-47 · Oštrelj: odbrana voza

[Oštrelj](../scenes/ostrelj/Main.js) više nije samo uvod: kad se borci ukrcaju, kamera ne gleda voz kako odlazi, nego počinje nivo. Igrač je mitraljezac na vagonu, a neprijatelji iskaču sa svih strana pruge, kao u [Oslobođenju Beograda](KONTEKST.md#liberation-of-belgrade-otpisani), samo u 3D. Pobeda je kad voz stigne na cilj.

- [ ] Odrediti cilj vožnje: Bihać, kuda voz prati delegate AVNOJ-a na zasedanje, ili front.
- [ ] Nivo napravljen po dogovorenom.

<a id="ig-42"></a>
### IG-42 · Scena Bihać Republic

Scena iz grupe Others na naslovnoj ([scena](../scenes/bihac/), [kontekst](KONTEKST.md#bihać-republic)); obim dorade dogovara vlasnik.

- [ ] Izabrati zadatak u oslobođenom Bihaću: pronaći Maršala, organizovati odbranu grada ili stići na zasedanje AVNOJ-a.

<a id="ig-43"></a>
### IG-43 · Scena Spomenici

Scena iz grupe Others na naslovnoj ([scena](../scenes/spomeniks/)); obim dorade dogovara vlasnik.

<a id="ig-44"></a>
### IG-44 · Scena physics-vehicle

Scena iz grupe Others na naslovnoj ([scena](../scenes/physics-vehicle/)); ime i obim dorade su otvoreni.

<a id="tz-01"></a>
### TZ-01 · Merenje težine nivoa botom

Odloženo. Bot igra nivo stotinama puta kroz logiku igre, bez pregledača, sa dve-tri taktike prosečnog igrača, i vraća kratak zbir pobeda, vremena i gubitaka; nivo koji ispadne pretežak ili prelak dobija nove vrednosti i novo merenje. Igra se pokreće kao u unit testovima, sa `Math.random` sa semenom; zajednički tok nivoa i jedan ulaz po sceni prave se tek tada, koliko botu treba. Prvi nivo je [Kraljevo](KONTEKST.md#siege-of-kraljevo); pokretanje traži odobrenje vlasnika.

- [ ] Napisati bota i taktike za Kraljevo, pa za ostale igre.
- [ ] Uvesti podešavanje tri nivoa težine za sve igre: jedan modul sa tri nivoa kao množiocima štete, preciznosti i reakcije neprijatelja i zdravlja igrača, srednji je današnja igra, sačuvan u [podešavanjima](../ui/settings.js); svaka igra ga primenjuje na svoja tri-četiri mesta ([pravilo](ARHITEKTURA.md#obrasci-pri-nadogradnji)), a izbor na ekranu traži odobren tekst. Bot meri svaki nivo posebno.

<a id="ar-31"></a>
### AR-31 · Pop Vlado po uzoru

[Pop Vlado](../assets/models/character/soldier/winston/README.md) je planinar iz igre prebojen u partizana; uzor mu je Vlado Zečević, pravoslavni sveštenik u partizanima ([fotografije](https://commons.wikimedia.org/wiki/Category:Vlado_Ze%C4%8Devi%C4%87)) (vlasnik, 4. 12. 2026).

- [ ] Codex precrtava teksture lica i odeće po fotografijama uzora, preko tekstura koje pravi [skripta](../scripts/prepare-partisan-women.py), u zasebne WebP fajlove (`-art.webp`), kao Mirin sako.
- [ ] Nove teksture uvezati u izgled lika ([PopVlado.js](../core3d/actor/derived/ww2/PopVlado.js)) i proveriti izbliza sa četiri strane.

<a id="ar-32"></a>
### AR-32 · Ju 88 precrtan

[Ju 88](../assets/models/aircraft/junkers-ju-88/README.md) ima najređe slike u katalogu: oko 35 piksela po metru, prema 60–90 kod ostalih aviona sa crtanim slikama, jer su mu ugrađene slike smanjene na 512 px.

- [ ] Codex precrtava slike oštrije, po postojećem razvijanju modela, u bojama Luftwaffe za period (vlasnik, 4. 12. 2026).
- [ ] Nove slike ugraditi u model i proveriti izbliza sa četiri strane.

<a id="ar-33"></a>
### AR-33 · Lica 3D vojnika

Svaki 3D vojnik treba da ima bar dva lica, kao nemački strelac ([lica](../core3d/actor/derived/ww2/GermanSoldier.js)) (vlasnik, 4. 12. 2026).

- [ ] Naći 3D vojnike koji imaju samo jedno lice.
- [ ] Codex crta drugo lice za svakog od njih, preko postojeće slike.
- [ ] Lica uvesti kao izbor za nivoe i katalog i proveriti izbliza.

<a id="ar-34"></a>
### AR-34 · 2D sprajtovi od 3D vojnika

Kako bi izgledali 2D sprajtovi napravljeni od 3D vojnika.

- [ ] Nekoliko 3D vojnika snimiti odozgo i sa strane, u nekoliko faza hoda i pucanja, kao proba van igre.

<a id="ar-35"></a>
### AR-35 · Maršal Tito

Maršal Tito kao varijacija 3D modela SS oficira, prebojenog u Titovu uniformu, na primer za zadatak u Bihaću iz [IG-42](#ig-42).

- [ ] Codex crta Titovu uniformu i lice preko slike SS oficira.
- [ ] Varijacija uvedena u katalog i proverena izbliza.

<a id="ig-50"></a>
### IG-50 · Prirodni nivoi

U nivou se nijedno lice ne ponavlja, a likovi ne izvode iste pokrete u isto vreme; ako koriste iste pokrete, ne počinju ih zajedno.

- [ ] Pravila upisati u [kontekst igara](KONTEKST.md).
- [ ] Svaki nivo proveriti: gde lica nema dovoljno, upisati u TODO potrebne varijacije (uz [AR-33](#ar-33)).
- [ ] Iste animacije likova pokretati u različitim trenucima, na zajedničkom mestu za sve igre.

# PLAN

Trajni spisak otvorenih poslova i ideja; završene stavke se uklanjaju, ovaj dokument ostaje.

| # | ID | Posao | Ko | Status |
|---|---|---|---|---|
| | **[TODO](#todo)** | | | |
| 1 | [TZ-01](#tz-01) | Merenje i korekcija težine svih igara botom, bez pregledača; odloženo | Claude | 📋 TODO |
| 2 | [IG-42](#ig-42) | Razraditi scenu Bihać Republic | Vlasnik, Claude | 📋 TODO |
| 3 | [IG-43](#ig-43) | Razraditi scenu Spomenici | Vlasnik, Claude | 📋 TODO |
| 4 | [IG-44](#ig-44) | Razraditi scenu physics-vehicle | Vlasnik, Claude | 📋 TODO |
| 5 | [AR-08](#ar-08) | Pregled Savine odeće sa naborima | Codex | 🔄 In progress |
| 6 | [IG-45](#ig-45) | Partizanke u svim nivoima sa partizanima, oko 20–25% boraca | Claude | 📋 TODO |
| 7 | [AR-11](#ar-11) | Varijacije uniformi Nemaca u raznim bojama, po istorijski mogućim | Codex, Claude | 🔄 In progress |
| 8 | [IG-46](#ig-46) | Strelac (lovac) umesto udaljenih vojnika u nekim nivoima | Claude | 📋 TODO |
| 9 | [AR-12](#ar-12) | Istorijske oznake svake varijacije | Claude | 📋 TODO |
| 10 | [AR-15](#ar-15) | Jedna boja uniforme i nasumična istrošenost u igri, za sve armije | Claude | 📋 TODO |
| 11 | [IG-47](#ig-47) | Oštrelj: posle ukrcavanja igrač je mitraljezac na vozu, do cilja | Vlasnik, Claude | 📋 TODO |
| 12 | [IG-48](#ig-48) | Ljudi u 3D katalogu prikazani u razmeri, po svojoj visini | Claude | 📋 TODO |
| 13 | [IG-49](#ig-49) | Svi 3D modeli tenkova, oružja i vozila iz Drugog svetskog rata u katalogu | Claude | 📋 TODO |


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

<a id="ar-08"></a>
### AR-08 · Pregled Savine odeće sa naborima

[Sava · Maslinasta](http://localhost:8080/pages/catalog.html#3d/vojnici/partizani/sava/maslinasta) i [braon izgled](http://localhost:8080/pages/catalog.html#3d/vojnici/partizani/sava/braon) imaju docrtan zatvoreni panel leđa na ispravljenom UV rasporedu. Izvor, oba prompta, precizna maska, ponovljiva priprema i provere sačuvani su u odeljku `backPanel` u [metapodacima](../assets/images/sources/partizani/savo-pixel-art/generation.json); [pregled obe boje](../assets/images/sources/partizani/savo-pixel-art/back-panel-preview.webp) napravljen je u Blenderu spreda, sa strane, otpozadi i izbliza. Pikseli van panela su nepromenjeni, a postojeće mape ostaju osnova za ponovljivu pripremu.

- [ ] Posle dozvole za browser proveriti nabore i šavove izbliza i u pokretu u katalogu, posebno zatvoreni panel leđa pri hodu i čučnju, izgled kape i prelaz na braon varijantu; browser nije pokrenut prema [DOCS-u](DOCS.md).

<a id="ig-45"></a>
### IG-45 · Partizanke u nivoima

U svakom nivou u kom se bore partizani oko 20–25% boraca su žene (vlasnik, 2. 12. 2026); u 3D nivoima to su [3D partizanke](../core3d/actor/derived/ww2/PartisanWomen.js).

- [x] Popis 3D nivoa i koliko partizanki ide u svaki (20–25% boraca):
  - [Bihać](../scenes/bihac/Main.js): 10 drugova lutaju ulicama, od njih 2–3 partizanke;
  - [Drvar](../scenes/drvar/Main.js): 7 drugova na položajima, od njih 2;
  - [Jablanica](../scenes/jablanica/Infantry.js): 11 boraca, od njih 2–3;
  - [Kraljevo](../scenes/kraljevo/Main.js): 6 partizana, od njih 1–2;
  - [Oštrelj](../scenes/ostrelj/Main.js): oko 20 boraca u vozu, pratnji i masi na peronu, od njih 4–5;
  - [Spomenici](../scenes/spomeniks/Main.js) imaju samo igrača, a [Crveni krst](../scenes/crveni-krst/Main.js) imenovane logoraše, pa ostaju bez izmene.
- [x] Partizanke uvedene u svaki od tih nivoa, u podrazumevanoj odeći iz kataloga, sa svojim oružjem i opremom.
- [ ] Povezati partizanke u 2D nivoe sa partizanima, oko 20–25% boraca: [atlas sa puškom](../assets/images/game-ready/vojnici/partizanka-03/) i [atlas sa ogrtačem i automatom](../assets/images/game-ready/vojnici/partizanka-ogrtac/) opisani su uz [uzore i gotove atlase](references/ww2-yu/partizanke/README.md#likovni-uzori-i-gotovi-atlasi), sa mapiranjem radnji u [prvom](../catalog/stories/partisanWoman03Art.js) i [drugom opisu arta](../catalog/stories/partisanWomanCapeArt.js). Claude povezuje iste resurse u prikaz aktera i nivoe, bez posebne kopije arta, i proverava prelaze radnji, oba smera, paljbu, pogotke i padove u granicama [dozvola](DOCS.md); tačan model automata sa ilustracije još nije potvrđen i ne vodi se kao MP40.
- [ ] Uključiti i [atlas iz Drvara](../assets/images/game-ready/vojnici/partizanka-drvar-1944/atlas.webp), sa [mapiranjem 11 radnji](../catalog/stories/partisanWomanDrvarArt.js). U [SideSoldierSprite.movement](../core/actor/soldiers/SideSoldierSprite.js) trenutno se uvek bira `walk` ako postoji; Claude treba da omogući zaseban izbor nacrtanog `run` kroz postojeći prikaz i katalog, prema stvarnom tempu aktera. Proveriti oba kretanja u oba smera, faze oslonca i leta, povratak na izabrani tempo posle paljbe/pogotka, ustajanje i padove; posebno rafal i tačku bljeska pri stojećoj i klečećoj paljbi. Codex je proverio slike i registraciju podataka, bez pokretanja browsera ili programskih testova.

<a id="ig-46"></a>
### IG-46 · Strelac (lovac) kao udaljeni vojnik

[Strelac (lovac)](../core3d/actor/derived/ww2/GermanLowpoly.js), model od oko sedamsto trouglova, zamenjuje udaljene nemačke vojnike u nekim nivoima, radi brzine igre (vlasnik, 3. 12. 2026).

- [ ] Popisati 3D nivoe u kojima se Nemci vide izdaleka, i koji modeli sada stoje tamo.
- [ ] Strelac (lovac) uveden u nivoe koje vlasnik izabere, a igra radi i izgleda kao pre.

<a id="ig-47"></a>
### IG-47 · Oštrelj: odbrana voza

Ideja vlasnika (3. 12. 2026). [Oštrelj](../scenes/ostrelj/Main.js) više nije samo uvod: kad se borci ukrcaju, kamera ne gleda voz kako odlazi, nego počinje nivo. Igrač je mitraljezac na vagonu, a neprijatelji iskaču sa svih strana pruge, kao u [Oslobođenju Beograda](KONTEKST.md#liberation-of-belgrade-otpisani), samo u 3D. Pobeda je kad voz stigne na cilj.

- [ ] Odrediti cilj vožnje, na primer Bihać ili front.
- [ ] Nivo napravljen po dogovorenom.

<a id="ig-48"></a>
### IG-48 · Ljudi u katalogu u razmeri

3D katalog svaki model uvećava da ispuni pogled, pa niža Mira izgleda veća od Nikoletine. Ljudi se prikazuju u razmeri, svako po svojoj visini u igri, da mogu da se porede (vlasnik, 3. 12. 2026); vozila i predmeti mogu da ostanu kako jesu.

- [ ] Pogled na čoveka u [Stage3D](../catalog/Stage3D.js) postavljen po zajedničkoj visini za sve ljude, ne po njegovoj, pa niži izgleda niže.

<a id="ig-49"></a>
### IG-49 · Svi 3D modeli iz Drugog svetskog rata u katalogu

Svi 3D modeli tenkova, oružja, vozila i slični iz Drugog svetskog rata koji već postoje u projektu ulaze u [katalog](KATALOG.md), kao bazen za igre (vlasnik, 3. 12. 2026).

- [ ] Popis takvih modela u `assets/models/` kojih nema u katalogu.
- [ ] Svaki od njih u katalogu, po [standardu kataloga](KATALOG.md).

<a id="ar-11"></a>
### AR-11 · Varijacije uniformi Nemaca

Nemački likovi dobijaju varijacije uniformi u raznim bojama, ali samo one koje su istorijski moguće za svakog od njih (vlasnik, 2. 12. 2026), po [mapi uniformi](UNIFORME.md). Pešadijski strelac, Strelac (lovac), SS mitraljezac, SS strelac i SS oficir već imaju feldgrau.

Cilj je da svaki nemački lik ima standardnu varijaciju, feldgrau, a neki i maskirnu (vlasnik, 3. 12. 2026). SD agent je u civilnom odelu, pa ga cilj ne obuhvata.

- [ ] Maskirna varijacija za likove za koje je istorijski moguća; SS mitraljezac, SS strelac, Strelac (lovac) i Pešadijski strelac je već imaju.

Predlozi, po izgledu lika u katalogu (SD agent je u civilnom odelu, pa nema varijacija); boja se menja samo na teksturi, kroj ostaje kakav je na modelu:

| Lik | Sada | Istorijski moguće varijacije |
|---|---|---|
| Pešadijski strelac | feldgrau, maskirna bluza u Splittertarn šari i svetla [tropska](UNIFORME.md#uniforme-pojedinih-jedinica), kao 92. grenadirski puk u Jugoslaviji; brdska kapa, izbor lica sa kosom | — |
| SS mitraljezac | feldgrau sa oznakama „Prinz Eugena” i maskirna bluza i navlaka šlema u Platanen šari uz feldgrau pantalone; [bela zimska navlaka](UNIFORME.md#zimske-uniforme-i-šinjeli) preko cele uniforme i šlema | — |
| Strelac (lovac) | feldgrau, lovačka oznaka; maskirna bluza u Splittertarn šari preko feldgrau pantalona; bela zimska navlaka preko bluze i pantalona | — |
| SS oficir | feldgrau oficirski šinjel sa oznakama „Prinz Eugena” i crni kožni mantil, kapa sa štitnikom | Sivozeleni kožni mantil izvori vezuju uglavnom za policiju, pa nije predlog. |
| SS strelac | feldgrau dugi šinjel sa oznakama „Prinz Eugena” i šlem; šinjel i navlaka šlema u Platanen šari; bela zimska navlaka preko šinjela i šlema | — |

<a id="ar-12"></a>
### AR-12 · Istorijske oznake svake varijacije

Svaka varijacija uniforme nosi istorijske oznake svoje vojske (vlasnik, 3. 12. 2026), po [oznakama jedinica](UNIFORME.md#oznake-jedinica). Nemci dobijaju standardne uniforme, feldgrau i maskirnu, i po potrebi još neku, a oznake jedinice se dodaju kad ih zatraži igra ili nivo i moraju biti podesive (vlasnik, 3. 12. 2026): jedinica je zapis svojih oznaka po mestima uniforme, podrazumevano [„Prinz Eugen”](../core3d/actor/derived/ww2/ssUnits.js), a nivo može da zada drugu, na obe varijacije. Spisak je po teksturama u katalogu:

| Lik · varijacija | Sada ima | Nedostaje |
|---|---|---|
| Pešadijski strelac · feldgrau | orao na grudima, trake na kragni; izbor Brdske jedinice (runolist na kapi i desnom rukavu) ili Kopnena vojska | ništa |
| Strelac (lovac) · feldgrau | ševron Gefreitera, orao na grudima, trake na kragni; izbor Lovačke jedinice (hrastovo lišće na desnom rukavu), Brdske jedinice (runolist) ili Kopnena vojska | ništa |
| SS mitraljezac · feldgrau | Odal runa na desnoj kragni, SS orao na levoj nadlaktici, SS rune i štit stranke na šlemu | čin na levoj kragni |
| SS strelac · feldgrau i maskirna | Odal runa na desnoj kragni; u feldgrau i SS orao na levoj nadlaktici, SS rune i štit stranke na šlemu | čin na levoj kragni |
| SS oficir · feldgrau | Odal runa na desnoj i oznaka SS-Untersturmführera na levoj kragni, SS orao na levom rukavu | ništa |

SS mitraljezac, Strelac (lovac) i Pešadijski strelac u maskirnoj bluzi istorijski su bez oznaka na bluzi.

- [ ] Proveriti petokrake partizana, kokarde četnika i mostrine Italijana na svim varijacijama.
- [ ] Dodati oznake iz tabele.

<a id="ar-15"></a>
### AR-15 · Jedna boja uniforme i nasumična istrošenost

Ista uniforma ima uvek istu, istorijsku boju, iz jednog izvora, kod svih vojnika i u svim armijama (vlasnik, 3. 12. 2026). Istrošenost nije zasebna varijacija nego stanje svake (vlasnik, 3. 12. 2026): skript za svaku teksturu uniforme pravi tri stepena istrošenosti, izbledelu boju na ramenima i leđima i blato na nogavicama i kolenima, a svaki vojnik u nivou nasumično dobija jedan od njih. Katalog pokazuje novu uniformu, bez izbora istrošenosti, a igra ništa ne boji dok traje (vlasnik, 3. 12. 2026).

- [ ] Nasumične nijanse i blato po vojniku uklonjeni, a svaka uniforma ima jednu boju.
- [ ] Skript pravi tri stepena istrošenosti za svaku teksturu uniforme.
- [ ] Vojnici u nivoima nasumično dobijaju stepen istrošenosti; katalog ostaje na novoj uniformi.

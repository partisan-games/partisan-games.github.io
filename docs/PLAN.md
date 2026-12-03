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

- [ ] Popisati nivoe sa partizanima i koliko boraca ima svaki.
- [ ] Partizanke uvedene u svaki od njih, sa oružjem koje nose njihovi drugovi u tom nivou.

<a id="ig-46"></a>
### IG-46 · Strelac (lovac) kao udaljeni vojnik

[Strelac (lovac)](../core3d/actor/derived/ww2/GermanLowpoly.js), model od oko sedamsto trouglova, zamenjuje udaljene nemačke vojnike u nekim nivoima, radi brzine igre (vlasnik, 3. 12. 2026).

- [ ] Popisati 3D nivoe u kojima se Nemci vide izdaleka, i koji modeli sada stoje tamo.
- [ ] Strelac (lovac) uveden u nivoe koje vlasnik izabere, a igra radi i izgleda kao pre.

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

<a id="ar-13"></a>
### AR-13 · Objedinjen izbor Italijana u katalogu

Italijani se u katalogu biraju kroz lice, uniformu i oružje, a ne kao zasebna stavka za svaku varijaciju (vlasnik, 3. 12. 2026). Sada je svaki od deset vojnika „Murge” zasebna stavka, sa jednim licem, jednom odećom i jednim oružjem ([italianNames](../catalog/stories/characters3d.js)).

Vojnik se sastavlja od četiri nezavisna izbora (vlasnik, 3. 12. 2026). To su lice (jedan od deset portreta), oprema (torbice, šinjel, torba ili ćebe), rod sa oznakama na kragni i oružje. Rod je pešadija ili mitraljeski bataljon i zapisan je kao jedinica, kao [„Prinz Eugen”](../core3d/actor/derived/ww2/ssUnits.js). Sada sve to vezuje jedan paket u [italianLooks](../core3d/actor/derived/ww2/italianLooks.js). Igra mora da nastavi da radi kao do sada (vlasnik, 3. 12. 2026): [Jablanica](../scenes/jablanica/Defenders.js) i [minobacačka posada](../core3d/actor/artillery/MortarCrew.js) zadržavaju svoje vojnike kao imenovane kombinacije tih izbora.

- [ ] Italijanski izgled razložen na lice, opremu, rod i oružje, a postojeći vojnici zadržani kao imenovane kombinacije; Jablanica i minobacačka posada izgledaju i rade kao pre.
- [ ] Italijanski vojnici objedinjeni u jednu stavku kataloga sa izborom lica, opreme, roda i oružja, kao kod SS mitraljesca.

<a id="ar-14"></a>
### AR-14 · Isti izbor za partizane i ostale likove

Partizani i ostali likovi standardizuju se isto kao Italijani u [AR-13](#ar-13) (vlasnik, 3. 12. 2026). Svaki lik se sastavlja od nezavisnih izbora lica, odeće, jedinice sa oznakama i oružja. Stavke kataloga spajaju se u jednu sa tim izborima samo uz potvrdu vlasnika za svako spajanje (vlasnik, 3. 12. 2026). Igre i dalje rade kao do sada, a postojeći likovi u nivoima ostaju kao imenovane kombinacije.

- [ ] Partizani razloženi na izbore; njihove stavke kataloga spojene tamo gde vlasnik potvrdi.
- [ ] Ostali likovi razloženi na izbore; njihove stavke kataloga spojene tamo gde vlasnik potvrdi.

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

# Optimizacija

Standard obuhvata učitavanje, izvršenje, crtanje i algoritme u celom projektu. Smernice za 3D prikaz važe za postojeći [Three.js](../libs/three/) i mobilne telefone. Ciljevi su u [Ciljevi](#ciljevi), a obrada pojedinačnih modela u [OBRADA-3D](OBRADA-3D.md).

Izvori, po brojevima u zagradama: [1] [Utsubo, 100 saveta](https://www.utsubo.com/blog/threejs-best-practices-100-tips), [2] [ThreeJS-Optimization-List](https://github.com/sboez/ThreeJS-Optimization-List), [3] [dev.to, 4 tehnike](https://dev.to/didof/optimizing-threejs-4-key-techniques-4lad), [5] [threejsresources](https://threejsresources.com/guides/performance-optimization), [6] [Codrops](https://tympanus.net/codrops/2025/02/11/building-efficient-three-js-scenes-optimize-performance-while-maintaining-quality/), [8] [Abratabia](https://www.abratabia.com/threejs/performance.php), [9] [MDN, WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices), [10] [Discover three.js, saveti](https://discoverthreejs.com/tips-and-tricks/), [11] [three.js forum, stotine likova sa kostima](https://discourse.threejs.org/t/optimization-of-large-amounts-100-1000-of-skinned-meshes-cpu-bottlenecks/58196), [12] [NotBlox, PERFORMANCE](https://github.com/iErcann/NotBlox/blob/main/PERFORMANCE.md), [13] [PlayCanvas, smernice](https://developer.playcanvas.com/user-manual/optimization/guidelines/), [14] [gltfpack](https://github.com/zeux/meshoptimizer/blob/master/gltf/README.md), [15] [gltf-transform CLI](https://gltf-transform.dev/cli), [16] [jvinhit, sabijanje glTF-a](https://jvinhit.github.io/blog/threejs-16-gltf-compression-draco-meshopt-ktx2/), [17] [Needle, optimizacija](https://engine.needle.tools/docs/how-to-guides/optimization/), [18] [three.js forum, šuma oktaedarskih impostora](https://discourse.threejs.org/t/a-forest-of-octahedral-impostors/85735), [19] [Unreal, HLOD](https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition---hierarchical-level-of-detail-in-unreal-engine), [20] [GPU Gems 3, gomile likova](https://developer.nvidia.com/gpugems/GPUGems3/gpugems3_ch02.html), [21] [Dobbyn i dr., Geopostors](https://ics-websites.science.uu.nl/docs/vakken/mcrws/papers_new/Dobbyn%20et%20al%20-%202005%20-%20Geopostors.pdf), [22] [Cesium, prelaz LOD-a treperenjem](https://cesium.com/blog/2022/10/20/smoother-lod-transitions-in-cesium-for-unreal/), [23] [three.js forum, meshoptimizer u pregledaču](https://discourse.threejs.org/t/mesh-simplification-using-meshoptimizer/63002), [24] [three.js forum, LOD i instance](https://discourse.threejs.org/t/lod-instancing/20524). Nedostupni automatskom čitanju: dva članka sa Medium-a (Kazuki Miyazaki, Akshay Pachouri) traže prijavu, hyperyond se ne razrešava (DNS), a priručnik three.js crta tekst tek skriptom.

Redosled rada: prvo ono što najviše smanjuje bajtove i trouglove (modeli, pa sabijanje, pa učitavanje po potrebi), a sitne mere kasnije.

## Ciljevi

Na sporoj vezi igrač odustaje pre Starta, pa svaka igra pre Starta učitava najviše 5 MB, a sve preko toga u igri ([Modeli po potrebi](#modeli-po-potrebi)). Nijedan lik nema više od 10.000 trouglova, a cilj je i manje. Nijedan kadar ne crta više od 100.000 trouglova odjednom, bar na telefonu.

Optimizujemo tako što iz koda i strukture resursa utvrdimo konkretan suvišan rad, uklonimo ga na svim pogođenim mestima i proverimo ponašanje i izgled. Merenja vlasniku nisu bitna, jer nema ciljnog uređaja: optimizujemo naslepo, za sve uređaje i sve što možemo, pa merenje brzine nije uslov za izbor, primenu niti završetak optimizacije, i ne predlaže mu se (vlasnik).

## Merenje

Ovi alati služe za posebnu dijagnostiku. Redovan rad prati pravilo iz [Ciljeva](#ciljevi).

| Šta | Kako se ovde meri |
|---|---|
| Megabajti pre Starta | `npm run load-size -- <igra>`; `LOAD_SIZE_FILES=20` dodaje najveće fajlove ([TESTING](TESTING.md)). |
| Trouglovi i pozivi za crtanje | `renderer.info.render` u probe-u, a čiji su, pokazuje sakrivanje grupe ([TESTING](TESTING.md#smoke-i-probe)) [1, 5, 6]. |
| Spora veza i telefon | probe sa `--slow=1600 --touch --size=390x844`. |
| Curenje memorije | `renderer.info.memory` se posle zatvaranja igre vraća na početnu vrednost [5]; ovde to čuva [leaks.spec](../tests/smoke/leaks.spec.js). |

Telefon češće pada zbog memorije nego zbog sporog crtanja [5].

## Učitavanje

- **Manji resursi u igrama na telefonu.** Za dodirni uređaj bez miša igra bira najmanju odgovarajuću varijantu iz [manifesta](../assets/phone.json) prema veličini prikaza. Pozadina može da se razvuče, a položaji, izrezi i veličine objekata zadržavaju izvorne koordinate. Računar, poziv izvan igre i resurs bez odgovarajuće varijante koriste izvor. Prikaz koji crta list sličica prosleđuje `gameAssets` i `assetSize`, a izrez uvek uzima kroz `sourceRect`, inače telefon učitava ceo izvor. Meri se raspakovana slika (širina × visina × 4 bajta), a ne fajl: list od 293 KB zauzima 9 MB. [Priprema](ART.md#pozadine-i-scene)
- **Ograničenje veličine.** Glavni model do oko 2 MB, sve pre Starta do 5 MB [5]; ostalo se učitava u igri, pre nego što zatreba, po [Modelima po potrebi](#modeli-po-potrebi).
- **Bez slike koju nijedan izgled ne prikazuje.** FBX učitavač inače povuče svaku sliku koju fajl imenuje, i kad je izgled odmah zameni. Model čiji svaki izgled nosi svoju sliku dobija `ownPictures: false` u opisu, kao [nemački low-poly strelac](../core3d/actor/derived/ww2/GermanLowpoly.js); kopija opisa koja menja samo `file` prenosi i to polje.
- **GLB umesto FBX-a** gde je moguće [1, 2]; FBX likovi ostaju dok ih ne zameni proveren GLB.
- **Sabijanje geometrije Draco-om** (`KHR_draco_mesh_compression`) jednom, ručno, sa `GLTFLoader.setDRACOLoader` [1, 5, 6, 16, 17]. Draco vraća iste 32-bitne brojeve i ne dira čvorove; meshopt iz gltf-transform-a kvantizuje tačke i za to menja matrice čvorova, pa bi pomerio osu elise i točka, a meshopt bez gubitka nije manji od samog gzip-a. Dekoder (oko 100 KB preko mreže) stiže tek sa prvim sabijenim modelom. Draco ne sabija animacije, pa GLB fajlovi samo sa pokretima ostaju kakvi su. Ni gltfpack ni gltf-transform ne čitaju FBX [14, 15], pa FBX likovi dobijaju sabijanje tek kao proveren GLB.
- **Redosled obrade** jednog GLB-a: `inspect` (da li je težak zbog geometrije, tekstura ili poziva), `dedup`, `prune`, `weld`, `resize`, teksture, pa sabijanje geometrije poslednje i samo jednom; original se čuva [15, 16]. `resample` bez gubitka briše suvišne ključne kadrove animacija [15].
- **Manje podataka po temenu**: zavarivanje, bez nekorišćenih atributa (tangente, boje, drugi UV) [1]; to rade skripte iz [OBRADA-3D](OBRADA-3D.md#obavezne-optimizacije).
- **Keš.** GitHub Pages šalje gzip i keš od 10 minuta [1].
- **Dinamički `import()`** teškog koda, kao ammo.js, tek kad zatreba [1, 3]; radi i bez bundlera.
- **Prevođenje šejdera iza ekrana učitavanja**: `renderer.compileAsync(scene, camera)` pre Starta, da prvi kadri ne zastanu [1, 5].
- **KTX2/Basis** smanjuje memoriju grafičke kartice 4–8 puta, ali ne i preuzimanje; samo ako telefon ostaje bez memorije [1, 5, 6, 8]. WebP i AVIF smanjuju samo preuzimanje, a u memoriji kartice su puna slika [16, 17]. KTX2 traži `KTX2Loader.detectSupport(renderer)`, inače teksture tiho izostanu [16].
- **Šejderi se prevode paralelno** kad se svi pokrenu pre provere (`KHR_parallel_shader_compile`), što `compileAsync` koristi [9].

## Modeli po potrebi

Igra iznad 5 MB pre Starta ne čeka modele koji se vide tek kasnije. Ide kroz [zajedničke delove](../core3d/assets/piecesOnDemand.js), kao u [Kraljevu](../scenes/kraljevo/Main.js), po pravilu vlasnika:

- Pre Starta samo ono što je u magli vidljivo sa početnog mesta (u igri bez magle, u prvom kadru) i likovi i vozila koji su u borbi od početka.
- Sudar ne zadržava objekat pre Starta: dodaje mu se kad mu stigne model.
- Odmah posle Starta ostatak stiže u pozadini, od najbližeg igraču ka najdaljem, bez merenja brzine veze i bez zamenskog oblika.
- Animacije se ne odlažu dalje: posle Drvara, Oštrelja i Kraljeva ostale su samo male uštede (vlasnik).
- Pre odlaganja proveri da li isti fajl već učitava nešto drugo u igri: nemački tenk u Kraljevu je isti R35 kao ustanički Renault, pa odlaganje ništa ne štedi. Ono što stiže dok igrač čita izveštaj ne odlaže se radi desetak kilobajta (vlasnik: mikro-optimizacije se ne rade).

Promena je spremna kada početni kadar dobija potrebne objekte, igra se nastavlja dok ostali stižu i odloženi objekti rade pri prvoj upotrebi.

<a id="postupak-iz-kraljeva"></a>
## Postupak iz Kraljeva za WW2 igre

Kraljevo je studija slučaja za svaku sledeću 3D WW2 igru. Kreni od resursa i toka konkretne igre. Prvo ukloni suvišne zavisnosti, potom olakšaj ono što ostaje i na kraju rasporedi učitavanje prema prvoj upotrebi. U 2D igrama plan učitavanja i dalje polazi od popisa slika, atlasa i animacija koje se stvarno traže. U obe vrste igre odvoj čekanje pre izbora ili Starta od čekanja do prve komande igrača.

U istoj izmeni osveži `tmp/kraljevo-popis-modela.md` svaki put kada se u Kraljevu promene modeli, prateće teksture ili animacije, njihova veličina, uloga ili faza učitavanja. Ažuriraj pogođene redove i zbir po fazama.

1. **Popiši stvarne zavisnosti.** Kreni iz koda igre i proveri koje fajlove mobilna partija traži pre izbora, posle izbora i pri dolasku do kasnijih delova nivoa. Za svaki jedinstveni model zapiši ulogu, putanju, veličinu i link do kataloga. Posebno vodi teksture, animacije i delove koje igra sama gradi. Za izbor između resursa koristi veličinu fajlova, broj trouglova i izgled u igri. Merenje vremena služi dijagnostici po potrebi.
2. **Deli postojeće resurse postave.** Ponovo upotrebi istu geometriju za više boraca, vozila ili rekvizita i proveri da se priprema jednom. Zadrži uloge boraca i klipove koje koriste. Raznovrsnost traži u postojećim licima, odeći i oznakama, prema [pravilu za varijacije](ART.md#varijacije-boraca). Lagan model mora da odgovara ulozi po izgledu. Novu teksturu prvo pokaži vlasniku u katalogu, pa je tek po odobrenju poveži sa igrom. Proveri i dodatke koji zbog jednog dela, poput ranca, povlače ceo teški model. [Nemačka postava](../scenes/kraljevo/defenders.js) · [Saborci](../scenes/kraljevo/insurgents.js)

   - **Oružje.** Za svaku prisutnu kategoriju pešadijskog oružja izaberi jedan najlakši postojeći prikaz koji odgovara upotrebi. U zbir uključi fajl modela i slike koje samo on povlači. Proveri prikaz u ruci, na opasaču i u letu gde se koriste. Pri zameni prikaza zadrži ponašanje, zvuk i animacije. Kraljevo koristi Mosin-Nagant, MG 34 i bombu s drškom. Deljenje oružja skinulo je sedam zahteva i 165.228 B pre izbora tenka. Zamena jedinog oficira s pištoljem puškarom na istom položaju skinula je još sedam zahteva i 133.554 B, uključujući pet klipova i oznaku na kragni. Kad sporedna uloga jedina povlači kategoriju oružja, prvo proveri može li je preuzeti postojeća uloga. [Provera zahteva](../tests/smoke/kraljevo-visibility.spec.js)
   - **Klipovi vojnika.** Grupiši klipove po radnji, položaju tela i hvatu oružja. Prednost daj najlakšem klipu koji igra već učitava i koji prolazi proveru stopala, hvata i prelaza u akciju. Proveri izvorni fajl svake izvedene poze ili rafala. U Kraljevu puškari dele mirni stav i uspravan trk, a dva pada iz stajanja i dva iz čučnja daju različite završne poze. Postojeći animator svakom borcu daje drugu fazu ponavljanja. Tri fajla manje znače 105.000 B manje pre izbora tenka. [Izbor klipova](../scenes/kraljevo/fighterClips.js) · [Faze pokreta](../core3d/actor/characters/CharacterModel.js)
     Klip rafala i stav iz kog je izveden ostaju upareni pri deljenju; [zajednički izbor pešadije](../core3d/actor/characters/withClips.js) čuva njihove posebne stavove. Zadrži različite reakcije na pogodak kad zajednički klip menja hvat ili vreme oporavka. U Kraljevu je skraćivanje duge reakcije do brzog puščanog trzaja dalo prenagao pokret, a zamena pištoljskog klipa neprirodan položaj pištolja. U proveri uporedi dužinu reakcije i trenutke opaljenja i bacanja granate. Zavisnosti uklanjaj iz konkretne igre, uz proveru drugih igara i kataloga pre brisanja fajlova.
   - **Stanja aktera.** Prati učitavanje neoštećenog, pogođenog i uništenog aktera, uključujući već postavljene olupine. Kad isti 3D model može da pokrije sva stanja, prikaži promenu materijalom, pomeranjem postojećih delova ili efektima. U 2D proveri da li se potrebne poze već nalaze u istom atlasu. U igri proveri prelaze između stanja i interakciju sa olupinom. [Oštećenje topa u Kraljevu](../core3d/actor/artillery/FieldGunDamage.js)
   - **Slični zakloni i rekviziti.** Prvo potraži najlakši postojeći model koji može da pokrije istu ulogu i sačuva potreban zaklon, gabarite i sudar. Rotacija i razmera mogu dati dovoljno razlike između ponavljanja. Kad postojeća manja tekstura zadržava detalje i na računaru, koristi je na svim uređajima, kao kod crkve u Kraljevu.
   - **Scenografija.** Ako pojednostavljivanje daje malu uštedu, proveri da li isti model sadrži poklopljene površine i identične ugrađene slike. Za plohu koja mora da se vidi s obe strane proveri da li je dovoljna jedna obostrana mreža. Uporedi boju, siluetu i čitljivost teksture u katalogu iz više uglova. [Spomenik ratnicima](../pages/katalog.html#3d/scenografija/spomenici/spomenik-ratnicima)
   - **Dodaci vojnika.** Zajedničko oblačenje u 3D igrama na telefonu preskače granate za pojasom. Ako igra isti model koristi za bacanje, učitava ga kao deo borbe. Prikaz u katalogu zadržava opremu. [Oblačenje](../core3d/actor/characters/accessories.js) · [Mobilna provera](../tests/smoke/soldier-accessories.spec.js)
3. **Rasporedi detalje prema udaljenosti i stvarnoj upotrebi.** Uz drum i druge bliske putanje koristi čitljive 3D modele. Jeftinije ukrštene slike drveća rasporedi dalje od puta, a za oborena stabla zadrži volumen. Učitaj početni teren, aktivne borce i vozila i potrebne prepreke. Udaljene delove puštaj u pozadini, od bližih ka daljim, dovoljno rano da budu spremni pri dolasku ili prvoj interakciji. Na telefonu zadrži borca u simulaciji i dodaj njegov 3D prikaz sceni kad uđe u kadar i domet kamere. [Raspored Kraljeva](../scenes/kraljevo/layout.js) · [Učitavanje i prikaz](../scenes/kraljevo/Main.js)
   Na telefonu traži zasebne slike fasada kad njihov zid uđe u kadar i približi se kameri. Gabarit i zaklon postoje od početka, a zid je jednobojan dok slika stiže. Domet se podešava prema brzini kretanja i razmeri scene. Tekstura na kartici ostaje u veličini prve slike, pa se jednobojna oslobodi (`dispose`) pre nego što dobije pravu sliku. U Kraljevu to pomera 85.838 B iz početnog učitavanja do prilaska gradu. [Učitavanje fasada](../core3d/assets/facadeMaps.js)
4. **Iskoristi vreme koje igrač već provodi u uvodu.** Klik na karticu ili „Insert Coin” pokreće pripremu dok traje novčić. Uvodni prozor se pokazuje odmah, umesto znaka učitavanja, a Start čeka kraj učitavanja ([pravilo](ARHITEKTURA.md)). Zajednički deo pripreme nastavlja se dok igrač bira, a izbor pokreće ono što zavisi od njega. Znak učitavanja prikazuje se ako posle animacije i kratke pauze priprema još traje. Kod „Play Again” ponovo upotrebi spremne resurse, uz novu fiziku i stanje partije. [Pokretanje igre](../scenes/main.js) · [Ponovni start](../tests/smoke/play-again.spec.js)
5. **Proveri od naslovne do igre.** U mobilnom pregledaču sa praznim kešom prođi istu putanju pre i posle izmene i uporedi zahteve i veličine po fazama. Proveri brzu i kasnu odluku, vidljivost pri okretanju kamere, prvu upotrebu odloženih delova i „Play Again”. Osveži popis resursa i upiši uštedu za svaku igru. Vizuelni pregled obuhvata bliske likove, oružje, drveće uz put i prelaz ka udaljenim prikazima gde ih igra ima. [Provera Kraljeva u pregledaču](../tests/smoke/kraljevo-visibility.spec.js)

   Pri poređenju odvoj veličinu svih fajlova modela od onoga što igra stvarno traži u svakoj fazi. Odloženi zahtev rasterećuje početak, dok manji fajl smanjuje i ukupan prenos. Za model koji stiže posle izbora, kao sud u Kraljevu, upiši uštedu u tu fazu. U poređenje uključi svaku prateću sliku i materijal koje igra zaista preuzima. [Sud u Kraljevu](../assets/models/building/town/kraljevo-court/README.md)

<a id="studija-kraljevo"></a>
### Studija slučaja · Kraljevo

| Šta treba prvo proveriti u sledećoj igri | Šta se pokazalo u Kraljevu |
|---|---|
| Da li razlika u licu ili odeći povlači ceo atlas ili drugi model? | Deljena mreža, atlas od 512 px i isečci nemačkih lica uštedeli su 1.577.340 B. |
| Da li sporedna uloga jedina traži svoje oružje, klipove i dodatke? | Puškar je preuzeo položaj oficira. Broj branilaca ostao je 30, uz sedam zahteva i 133.554 B manje pre izbora tenka. |
| Da li dva klipa obavljaju istu radnju uz isti hvat? | Zajednički stav i uspravan trk i manji izbor padova skinuli su tri fajla i 105.000 B pre izbora. Posebne reakcije na pogodak su tokom probe sačuvane tamo gde je zajednički klip narušio pokret. |
| Može li ista mreža da pokrije različita stanja? Može li postojeća tekstura da pokrije lakšu mrežu? | Top deli jednu mrežu za tri stanja. Sud je sa istom fasadom spušten sa 1.036 na 628 trouglova i sa 70.922 na 19.632 B. |
| Kada se predmet prvi put vidi, crta ili koristi? | Lakša stabla su dalje od puta. Udaljena scenografija stiže posle izbora, a prikaz borca na telefonu ulazi u scenu kada je u kadru i dometu. |

Rezultati u tabeli odnose se na pojedinačne izmene i njihove faze. Referentni mobilni ulazak u Kraljevo obuhvata 3.278.522 B pod `assets/models/` pre izbora i 327.514 B posle izbora za zabeleženi skup zahteva. Za sledeću igru zapiši njene početne i završne vrednosti po istim fazama, uz konkretne promene prikaza ili ponašanja koje si proverio. [Popis Kraljeva](../tmp/kraljevo-popis-modela.md) · [Provera mobilne partije](../tests/smoke/kraljevo-visibility.spec.js)

## Geometrija i pozivi za crtanje

- **Budžet za telefon**: oko 100 poziva za crtanje i 100.000 trouglova po kadru [1, 5]; izvori se razlikuju, pa [6] dozvoljava i nekoliko stotina poziva, a [12, 13] 100–200 za slabe telefone.
- **Sakrivanje umesto uklanjanja**: `visible = false` ili `Layers` za grupe, jer dodavanje i uklanjanje iz scene košta više [10].
- **Odloženo dodavanje prikaza borca.** U mobilnom Kraljevu borac je u simulaciji od početka. Njegova grupa sa modelom i efektima ulazi u scenu kad njene granice uđu u kadar i domet kamere, a odvaja se kad iz njih izađe. [Kraljevo](../scenes/kraljevo/Main.js)
- **InstancedMesh** za isti oblik i materijal ponovljen mnogo puta [1, 5, 6, 8]; ovde jele u [trees.js](../core3d/geometry/trees.js) i delovi u [InstancedParts](../core3d/assets/InstancedParts.js). Smanjuje pozive, ne trouglove, i ne radi za lik sa kostima. Posle pomeranja kopija ide `instanceMatrix.needsUpdate` i `computeBoundingSphere()`. Kamera odseca celu grupu kopija ili nijednu, pa se kopije rasute po velikom prostoru dele po kvadratima: ograda logora Crvenog krsta u kvadratima od 30 m spustila je kadar na telefonu sa 137.000 na 120.000 trouglova.
- **Isti komadi na telima koja fizika pomera**, kao zidovi od džakova i žičana ograda u Kraljevu, crtaju se zajedno, po jednom za svaki oblik i materijal ([MovingCopies](../core3d/assets/MovingCopies.js)). Komad ostaje na svom telu, pa ga tenk gura i gnječi i metak pogađa kao i pre, a kopije van kadra se ne crtaju. Deo nivoa koji stiže kasnije sam se dodaje (`add`).
- **Daleka pokretna vozila zajedno.** Vozilo iz delova koji se okreću (točkovi, gusenice, kupola) troši i do 30 poziva, a sa daljine se ti pokreti ne vide. Zato se živa vozila dalja od 200 m u Kozari crtaju kao kopije spojenog modela, po jedna grupa za svaki materijal vrste, a izbliza i kao olupina svako svojim modelom ([DistantTargets](../scenes/kozara/DistantTargets.js)). Vrsta sa mnogo komada u kadru, kolona ili baterija, prvi je kandidat.
- **Spajanje statične geometrije** po delu scene i materijalu, nikad cele scene u jedan komad, jer se tada ne odseca ništa izvan kadra [1, 5, 6, 8]; ovde je teren Oštrelja jedan komad, a šuma ima sve jele u kadru.
- **Odsecanje izvan kadra** ostaje uključeno (`frustumCulled`); liku koji ivicom ekrana nestaje pre vremena povećava se sfera granica [1, 5, 6, 8].
- **LOD** daljinom: svaki nivo 50–80% manje trouglova; smanjuje trouglove, ne pozive, pa ide uz InstancedMesh [1, 5, 6, 8]. Daleki likovi kao slike su vrsta LOD-a ([Daleki modeli](#daleki-modeli)).
- **Statični predmeti**: `matrixAutoUpdate = false` posle jednog `updateMatrix()` [1, 5], kao [Corpses](../core3d/actor/Corpses.js).
- **Pogađanje (raycast)** samo na malom spisku ili prostijim oblicima [1, 5, 8].
- **2D slika umesto modela koji stoji uz kameru** (vlasnik): ono što se ne pomera prema oku, kao oružje igrača u prvom licu, snima se jednom iz igre na providnoj pozadini, na visini ekrana od 1.080 piksela i istim uglom vida, pa se crta kao slika srazmerna visini ekrana, oko tačke koja je bila sredina ekrana. Nestaju trouglovi, svetlo i poseban prolaz crtanja, a slika se može doraditi (izjednačena debljina krsta nišana). Trzaj i dim se crtaju u 2D. Krst nišana mora biti na sredini, gde idu meci, što se meri na slici. Ovde [nišan Flakvierlinga](../core3d/actor/flak/FlakView.js) u Oštrelju: model od 2.259 trouglova postao je slika od 29 KB.

## Likovi sa kostima

- **Kosti koče procesor, ne karticu**: kod stotina likova najveći deo kadra odlazi na `AnimationMixer.update`, `updateMatrixWorld` svih kostiju i `Skeleton.update` [11]. Trošak raste sa brojem kostiju puta brojem likova; za telefon se pominje oko 30 kostiju [11], a naši likovi imaju 60–110.
- **Ređe animiranje dalekih likova**: mikser se pokreće svakog 2.–4. kadra sa sabranim `dt`; na 3–4 razlika se jedva vidi, na 12 seckanje [10, 11]. Da i kosti preskoče rad, potreban je `bindMode = 'detached'` i ručno ažuriranje korena kostura [11].
- **Lik van kadra** pomera kosti svakog četvrtog kadra, sa sabranim vremenom, a čim se nacrta, u svakom ([LimbPace](../core3d/actor/characters/LimbPace.js)). Njegovo kretanje, gađanje i sudari idu u svakom kadru. Igra koja lika van kadra vadi iz scene, kao Kraljevo, to mu javlja kroz `outOfSight`.
- **Temena bez ponavljanja.** FBX navodi temena svakog trougla posebno, pa kartica isto teme pomera kostima i do četiri puta. Obučenom liku se jednaka temena spoje ([weld](../core3d/geometry/weld.js), kroz [optimizeGeometry](../core3d/assets/optimizeGeometry.js)): radnik sa 19.026 pada na 5.156, žene sa oko 16.000 na oko 3.500. Izgled je isti, jer se spajaju samo temena jednaka u svim podacima. Odeća koja menja geometriju zato čita trouglove kroz `index` kad ga ima.
- **Isti delovi kože zajedno.** Lik čiji delovi nose istu sliku dobija `mergeAlike: true` u opisu ([mergeSkins](../core3d/geometry/mergeSkins.js)): radnik ima 10 delova umesto 18, pa i toliko crtanja, senki i skupova kostiju. Delovi koje odeća boji zasebno (košulja, pantalone, lice, kapa) imaju svoje slike i ostaju odvojeni.
- **Najniža tačka lika koji pada** traži se među najisturenijim temenima svake kosti ([lowestPoint](../core3d/actor/characters/lowestPoint.js)), a po svim temenima samo jednom, za konačan položaj.
- **Tlo pod likom** traži se jednom po kadru za isto mesto ([Character](../core/gameplay/bodies/characters/Character.js), `supportHeight`), jer je zrak kroz ceo grad skup, a pita ga više delova istog lika.
- **Zajednički kostur po pokretu** za mnogo istih likova u istom pokretu: jedan kostur po klipu umesto po liku [11]; daleki likovi kao slike su jeftinija zamena ([Daleki modeli](#daleki-modeli)).
- **Granice lika** se ne računaju u svakom kadru; dovoljna je stalna, nešto veća sfera [13, 17].

## Daleki modeli

Sve tehnike kojima industrija crta daleke predmete jeftinije; ocena važi za ovaj projekat (WebGL, bez build koraka, telefon).

Za redovne i udaljene modele važi [isti postupak pojednostavljenja mreže](OBRADA-3D.md#postupak-pojednostavljenja-glb-mreže). Redovni model se prihvata nakon pregleda izbliza, a udaljeni na udaljenosti upotrebe i pri prelazu. Oba prvo prolaze [proveru u katalogu](KATALOG.md#lakši-model-prvo-u-katalog).

- **LOD od istog modela**: `THREE.LOD` sa prostijom geometrijom na daljini [1, 5, 6, 8]. Prostija verzija nastaje unapred skriptom (bolje, jer se ne preuzima ni ne računa u igri [23]) ili u pregledaču, [SimplifyModifier](../libs/three/examples/jsm/modifiers/SimplifyModifier.js) ili meshoptimizer-om; SimplifyModifier je slab na gustim mrežama, meshoptimizer nije [23]. LOD meri daljinu svakog predmeta u svakom kadru [24], pa se isplati za teže predmete, ne za sitnice.
- **Prelaz između nivoa**: naglo menjanje se vidi kao iskakanje; skriva se pragom iza magle, kratkim pretapanjem ili treperenjem kroz masku (*dithering*), koje je jeftinije od providnosti [22].
- **Spojeni posrednik (HLOD)**: grupa dalekih predmeta, npr. svi džakovi jednog zaklona ili kuće jedne ulice, zamenjuje se jednim prostim spojenim modelom sa jednim materijalom; smanjuje i trouglove i pozive [19].
- **Slika okrenuta ka kameri (billboard)**: jedna slika za simetrične predmete; ovde već drveće i padobranci.
- **Impostor iz više uglova**: model snimljen unapred iz mnogo pravaca u atlas (boja, normala, dubina), a šejder bira najbliži ugao; oktaedarski raspored pokriva i pogled odozgo, piše dubinu pa baca senku, i retko traži pretapanje [18]. Šuma od 200.000 stabala radi i na telefonu [18]. Mana: memorija atlasa i preklapanje providnih piksela [18].
- **Dinamički impostor**: slika dalekog predmeta snima se u igri i obnavlja kad se ugao dovoljno promeni; ne traži pripremu, ali troši crtanje u teksturu.
- **Animirani impostor za likove**: niz sličica pokreta po uglu; memorija raste sa brojem uglova puta sličica [21], pa se ograničava na nekoliko pokreta (hod, stajanje, pad). Mešavina: model izbliza, impostor daleko [21].
- **Animacija u teksturi (VAT, kosti u teksturi)**: položaji kostiju ili temena svih sličica u teksturi, a likovi iste vrste kao instance u jednom pozivu [20]; skida kosti sa procesora, koji ovde koči [11].
- **LOD kostura i animacije**: daleki lik sa manje kostiju, ređim osvežavanjem miksera ili zajedničkim kosturom po pokretu (vidi Likovi sa kostima) [11].
- **Instance po nivou**: isti predmeti po nivou u jednom `InstancedMesh`, pa jedan poziv po nivou [20, 24].
- **Prostiji materijal na daljini**: bez mape normala i senki, `MeshLambertMaterial` ili osnovni; daleki predmeti samo primaju senku [12].
- **Odsecanje**: magla i `camera.far`, granica crtanja po vrsti predmeta (sitnice bliže), zaklanjanje drugim predmetima (*occlusion culling*), u WebGL-u skupo i retko isplativo bez upita kartici [1, 5].
- **Pozadina umesto geometrije**: panorama horizonta, naslikane planine na valjku ili kupoli, slojevi sa paralaksom; teren u daljini kao prosta mreža sa upečenom bojom.
- **Detalj upečen u teksturu**: sitan oblik kao mapa normala ili paralakse umesto trouglova.
- **Teren po daljini**: geomipmapping, clipmap ili CDLOD, mreža ređa što je dalje; ovde sažet model terena (Izmereno u scenama).
- **Učitavanje po delovima sveta**: daleki delovi kao posrednici dok se ne učitaju [19]; u [Kraljevu](../scenes/kraljevo/Main.js) modeli pre Starta padaju sa 9,4 MB na 8,0–8,6 MB, jer likovi sa animacijama (6,3 MB) i dalje dolaze pre Starta; pravilo je u [Modeli po potrebi](#modeli-po-potrebi).
- **Virtuelna geometrija (Nanite, mesh shaderi)**: mreža u grozdovima koje kartica sama bira po daljini; traži WebGPU i compute, pa za WebGL ovog projekta otpada.
- **Tačke i Gaussian splatting**: daleki predmet kao oblak tačaka; za snimljene prostore, ne za naše modele.

Za ovaj projekat redom isplativosti: impostori iz više uglova za daleke likove (Kraljevo, Crveni krst), spojeni posrednik ili LOD za ponovljene predmete kao džakovi, pa animacija u teksturi ako i dalje koče kosti. Daleki lik je 2D slika okrenuta ka kameri, kao [padobranci u Drvaru](../core3d/actor/soldiers/ParachutistSprite.js), a 3D model tek izbliza; slike se ne crtaju ručno, nego snimaju iz samog 3D modela iz nekoliko uglova, a prikazuje se ona najbliža uglu pogleda; to može biti najveća ušteda u scenama sa mnogo ljudi. `THREE.LOD` sa prostijim modelom ili slikom u daljini ide na daleke zgrade, vozila i avione tamo gde kadar i dalje prelazi 100.000 trouglova. Za primenjenu tehniku proveriti izgled u istom kadru i pri prelazu između prikaza.

## Materijali i teksture

- **Rezolucija teksture prema predmetu u igri.** Ovde važe plafoni 128 px ispod 0,50 m, 256 px do 1,50 m i za običnu scenografiju, a 512 px za veće ljude i vozila; manji resurs se ne povećava. Teren i zidovi koriste istu malu sliku koja se ponavlja: veličina cele podloge nije razlog za veći atlas. [Pravila dimenzija, palete i kompresije](ART.md#paleta-i-kompresija-tekstura). Slika od 2048 px sa mipmapama zauzima oko 22 MB memorije [1, 5, 8].
- **Deljenje materijala**: isti materijal, ne kopija po meshu, i atlasi tekstura [1, 5, 6, 8].
- **Prozirnost**: lišće i slama kao `alphaTest` (MASK), ne prozirno; prozirnih površina malo [1]. Isto je u [OBRADA-3D](OBRADA-3D.md).
- **Svetla se ne dodaju i ne uklanjaju u igri**, jer se šejderi tada prevode ponovo; gase se sa `visible = false` ili jačinom 0 [1, 2, 10].

## Crtanje

- **Gustina piksela** ograničena: ovde 2, a na telefonu 1,5 ([Scene3D](../core/Scene3D.js)) [1, 5, 6, 8].
- **Gustina piksela prati uređaj.** Kad 3D igra tri sekunde ne stiže 27 slika u sekundi, crta se sa 1,5, pa 1,25, pa 1 pikselom po tački ekrana, i ponovna partija zadržava smanjeno ([DrawnPixels](../core/DrawnPixels.js)). Granica ostaje 30 slika u sekundi (vlasnik). Katalog ostaje oštar.
- **Antialiasing** se gasi kad je gustina piksela veća od 1 [1, 2, 5]; [10] ipak nalazi da je ugrađeni MSAA jeftin i na slabim telefonima, a FXAA i SMAA skuplji. Ovde je isključen na telefonima i tabletima (dodirni ekran bez miša, `isHandheld` u [config.js](../config.js)), a oni crtaju i najviše 30 sličica u sekundi ([GameLoop](../core/GameLoop.js)); vlasnik ih je uveo bez merenja.
- **Svetla**: što manje, hemisferno i jedno usmereno [1, 2, 6].
- **Senke** samo na važnim predmetima, mapa 512–1024 na telefonu, uzak okvir kamere senke; statične senke sa `shadowMap.autoUpdate = false` i `needsUpdate` samo kad se nešto pomeri [1, 5, 6, 12]. Svaki predmet koji baca senku crta se još jednom za usmereno svetlo, a za tačkasto šest puta [10, 12, 13]; zato senku bacaju bliski likovi, a daleki je samo primaju. Ovde je mapa 512 ([light.js](../core3d/light.js)).
- **Obrisi i drugi prolazi preko celog ekrana** koštaju svaki piksel; na telefonu ih nema ([drawsOutlines](../core/Scene3D.js)) [1, 5, 6, 8].
- **Manje sličica u sekundi** na sporom uređaju; petlja već staje kad je kartica skrivena ([PausePolicy](../core/PausePolicy.js)) [1, 3, 5, 6].
- **Bez novih objekata u svakom kadru**: privremeni vektori se ponovo koriste, a meci i čestice uzimaju iz bazena [1, 2, 5, 8].

## Memorija

- `dispose()` geometrija, materijala, tekstura i render targeta kad se uklone, jer uklanjanje iz scene ne oslobađa grafičku memoriju; deljeno se oslobađa tek kad ga niko ne koristi [1, 3, 5, 6, 8]. Ovde to radi `disposeScene` u [Scene3D](../core/Scene3D.js) na kraju igre.

## Izmereno u scenama

Ranije zabeleženi rezultati daju kontekst za postojeće tehnike.

**Pre Starta** (`npm run load-size`) i **kadar na telefonu** (mobile-check ili probe sa `--touch`, bez senki) svake igre su u README-u njenog foldera. Najveći deo 3D scena su modeli likova, a [ammo.js](../libs/ammo.js) ima 1,9 MB. Merenje se razlikuje i do 3 MB od pokretanja do pokretanja, jer scene nasumično biraju likove, pa se mera proverava na pojedinačnim fajlovima.

**Mreža**: GitHub Pages šalje samo gzip, keš pregledača je 10 minuta (`max-age=600`), a svako objavljivanje menja oznaku svih fajlova, pa ih igrač tada preuzima ponovo. Kraljevo pre Starta učitava 164 JS modula (2,9 MB) u lancu do 8 nivoa. `modulepreload` spisak na lokalnom serveru (HTTP/1.1, 6 veza, 150 ms kašnjenja) nije skratio ni Kraljevo (16,8 s bez spiska, 17,2 s sa njim) ni Krupanj, jer usko grlo nije dubina uvoza nego broj veza; na HTTP/2 nije izmeren.

**Proverene mere u scenama:**

- Bihać skriva 15 sedećih delegata iza neprozirnih zidova do otvaranja vrata (tada se prikazuju svi, bez promene tela i prolaza) i ne crta šest lica senke udaljenog tačkastog sunca. Mera je broj predaja renderera u zamrznutom početnom kadru, ne FPS. [Prikaz dvorane](../scenes/bihac/Main.js).
- Avatar spaja statične kocke u prostorne grupe sa bojom u temenima, uz originalne skrivene objekte za sudare. Spojena geometrija odgovara postojećem shaderu kontura, koji proširenje siluete računa u prostoru običnog mesha. Grupe imaju grublje granice vidljivosti, pa glavni prolaz obrađuje nešto više trouglova; ovo je ušteda crtanja, ne FPS-a. [Grupe kocki](../scenes/avatar/renderBatches.js).
- Drive to Split deli iste instance maslina, žbunja i trave u prostorne grupe koje kamera i sunce mogu zasebno da odbace. Cena su dodatna crtanja; ovo smanjuje rad nad geometrijom, bez potvrđenog dobitka FPS-a. Sunce ima jednu usmerenu senku blizu vozila, isključenu na dodirnom prikazu. [Raslinje](../scenes/dalmatia/nature.js) · [Svetlo](../scenes/dalmatia/Main.js).
- Rajlovac ne crta šest lica senke udaljenog tačkastog svetla Meseca, bez promene ostale rasvete. To je mera crtanja, ne FPS-a. [Mesec](../scenes/rajlovac/Main.js).
- Drvar spaja kamenje i razbacane bačve i sanduke po materijalu u kvadratima od 30 m, a senke pokrivaju samo dvorište i bližu okolinu (vlasnik): prvi kadar 442 → 278 poziva i 236 → 185 hiljada trouglova, izgled isti. Najveći ostatak su senke likova. [Drvar](../scenes/drvar/Main.js).
- Rajlovac na svim udaljenostima koristi stabljiku kukuruza od 160 trouglova i mrežu Do 17 od 3.039 trouglova (lowpoly). Izmereno na 844 × 390 posle Starta: u kukuruzu 349 poziva i 115.000 trouglova, na ivici aerodroma 186–305 poziva i 72.000–88.000 trouglova. Trouglovi su blizu budžeta, a pozivi su tri puta iznad njega: lowpoly Do 17 ima 23 materijala sa 22 slike, pa svaka grupa Dorniera crta 24 puta. Posle atlasa i zajedničkih oznaka (svi Dornieri dele oblike oznaka prvog, pa se svaka vrsta crta jednom po grupi): 197 poziva u kukuruzu i 149 na ivici aerodroma. [Rajlovac](../scenes/rajlovac/Main.js).
- Zgrade od kutija ne crtaju donju stranu ([city.js](../core3d/city.js)), a kuće grada iz lavirinta dele materijale po slici i spojene su po kvadratima od četiri polja ([mazes](../core3d/mazes/index.js)): Bihać 732 → 332 poziva. Svaka strana kutije sa svojim materijalom je poseban crtež.
- Zvuk scene ostaje na punom prolazu kroz vlasnike izvora dva puta po kadru: izmereno 0,006–0,017 ms po prolazu (Jablanica, Drvar, Rajlovac, Oštrelj), a pamćenje nepromenjenih vlasnika bi rizikovalo izgubljen prvi zvuk aktera dodatog mimo scene.
- 2D platno u kadru ne crta kroz `ctx.filter`, ne sastavlja nepromenjenu sliku iznova i ne menja veličinu pomoćnog platna: filter jednom ispeče [filteredImage](../core/io/filteredImage.js), mirna pozadina sa rekvizitima se sastavi jednom kad se sve učita ([BattleBackground](../core/objects/BattleBackground.js)), a veličina platna se poredi zaokružena, jer svet na ekranu može imati razlomljenu visinu, a platno samo cele piksele ([Neretva](../scenes/neretva/Battlefield.js)). Izmereno na 844 × 390, crtanje kadra: Ustanak 5,9 → 1,2 ms (filter bunkera), Sremski front 4,9 → 1,3, Neretva 3,5 → 1,6; ostale 2D igre su bile ispod 1,4 ms. Proveru daje `npm run probe -- <igra> "eval:…"` sa `getImageData(0, 0, 1, 1)` posle svakog crtanja, da se izmeri i rad platna, ne samo poziv.
- Mirna 2D pozadina sa svim svojim slojevima (izmaglica, krateri, senke, rekviziti) crta se jednom u pikselima ekrana, pa se svakog kadra samo prekopira ([ScreenPicture](../core/io/ScreenPicture.js)): Krupanj, Neretva, Ustanak i Sremski front. Sloj koji se menja, kao krater, poziva `outdate()`. Efekti bez ijedne vatre i dima ne diraju platno.
- Igra na telefonu crta 30 slika u sekundi, a tolerancija ranijeg kadra u [GameLoop](../core/GameLoop.js) mora biti manja od pola kadra najbržeg ekrana: sa 1000/120 ms ekran od 120 Hz je naizmenično pokazivao slike posle 25 i 33 ms, pa je pokret trzao i kad je crtanje bilo brzo. Ritam se proverava nizom vremena kadara sa malim odstupanjima, kao u [testu petlje](../tests/unit/core/GameLoop.test.js).
- Zajednički 3D dim na telefonu koristi približno upola manje čestica. Dimni trag aviona zadržava trajanje pojedinačnog oblaka i emituje oblake upola ređe. [Gustina dima](../core3d/smokeDensity.js) · [Dimni trag](../core3d/actor/aircraft/SmokeTrail.js)
- Na telefonu 3D scena čuva 48 najnovijih projekcija pogodaka i opekotina. Kraljevo zadržava do 120 segmenata tragova točkova, a Jablanica do 16 opekotina na zidu. Pri prelasku granice najstariji trag oslobađa svoju geometriju i materijal. [Tragovi pogodaka](../core3d/decals.js) · [Mobilna provera](../tests/smoke/combat-marks.spec.js)
- 2D renderer slaže slojeve iznova svakog kadra: izmereno do 0,015 ms za 100 objekata (Neretva u igri), pa pamćenje redosleda ne bi donelo ništa vidljivo, a rizikovalo bi pogrešan redosled pokretnih objekata.
- Zraci 3D kolizije idu kroz sve prepreke, bez prostorne mreže, a animacije svih likova se osvežavaju svakog kadra: u pregledaču bez grafičke kartice zraci troše do 1,3 ms po kadru (Kraljevo, četiri zraka kroz jedan veliki teren, kom mreža prepreka ne pomaže; pomogla bi podela terena na delove) i 0,7 ms (Rajlovac), ostale igre ispod 0,2 ms, a animacije do 0,9 ms za 40 likova (Kraljevo). Ušteda ne bi bila vidljiva, a ređa poza udaljenih likova rizikuje trzanje pri približavanju (odluka agenta).
- Tela likova ostaju FBX (vlasnik): GLB bi skratio obradu tela sa ~150 na ~4 ms, ali ukupno čekanje određuju bajtovi, a prelaz traži Phong materijal u loaderu i proveru imena materijala, kostiju i animacija svih 21 tela.
- Kamera ne crta dalje od magle (`camera.far`), pa Oštrelj ne crta ništa iza 170 m.
- Oštrelj crta iste nepokretne delove šina instancirano, u kratkim deonicama koje zadržavaju odbacivanje van pogleda. Grupe imaju grublje granice vidljivosti, pa glavni prolaz obrađuje nešto više trouglova; ovo je ušteda crtanja, ne FPS-a. [Pruga](../scenes/ostrelj/Main.js).
- Ratweek ne crta komad pruge čiji je najbliži ugao kutije dublje od magle ([landscape.js](../scenes/ratweek/landscape.js)); dubina linearne magle je dubina duž pogleda, ne udaljenost. Pruga je [deo sa retkim pragovima](../assets/models/railway/track-sparse/README.md), 156 trouglova na 15,5 m, a ne deo sa nasipom i pričvršćenjima od 2.789 trouglova na 8 m (vlasnik), pa joj ne treba ni slika šina u daljini.
- Drvo kao dve ukrštene fotografije sa izrezom lišća ima 16–24 trougla umesto 700–1.400 i izgleda fotografski kao modeli sa kartama lišća; ne može da leži, pa oboreno drvo ostaje model ([Tree](../core3d/actor/nature/Tree.js)).
- Teren iz mape visina sažima se samo u nacrtanom delu: sažeta mreža za fiziku vozila lebdela bi iznad točkova ili tonula. Mapa sa 256 nivoa sive daje stepenice koje se slabo sažimaju, pa je pre sažimanja treba zagladiti Gausovim zamućenjem, i za crtež i za fiziku.
- Labavo telo fizike sme da zaspi, pa se džakovi, ograde i ruševine koji stoje ne računaju; samo vozilo ostaje uvek budno ([Vehicle](../core3d/physics/Vehicle.js)). Uklonjeno telo budi ono što ga dodiruje ([PhysicsWorld](../core3d/physics/PhysicsWorld.js)), a igra koja telo gurne impulsom prethodno zove `activate()`.
- Fizika ostaje svim igrama koje je imaju, i Kraljevu (vlasnik), ali [ammo.js](../libs/ammo.js) (1,9 MB, preko mreže 453 KB) ne zadržava igru pre nego što počne da skida modele: [physics](../core3d/physics/index.js) daje `ammoReady`, koji igra u `init()` čeka zajedno sa `requestModels`, pa se Bullet prevodi dok modeli stižu; `Ammo` je tek posle toga.

**Ne isplati se sada**: kasnije učitavanje modela likova koji su na bojištu od početka, kao Nemaca u Kraljevu: to je kvazi-optimizacija, jer se igra bez njih ne može igrati, pa se ne radi (vlasnik); esbuild samo za objavljivanje (JS je oko 1 MB od 15–31 MB, a objavljeno bi se razlikovalo od testiranog), WebGPU (eksperimentalan), Brotli (Pages ga ne nudi) i lenji uvoz ammo.js-a, jer ga učitavaju samo Kraljevo, Jablanica i Vožnja za Split, a sve tri prave fiziku pre Starta. Chromium bez ekrana crta Oštrelj i Kraljevo za 3 ms po kadru i sa antialiasingom i bez njega.

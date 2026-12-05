# Optimizacija 3D scena

Pravila za brže učitavanje i crtanje Three.js scena ovog projekta: bez build koraka, sa [libs/three](../libs/three/), i za mobilne telefone. Ciljevi su u [EN-03](PLAN.md#en-03): najviše 5 MB pre Starta i 100.000 trouglova po kadru na telefonu. Obrada pojedinačnih modela (teksture, decimacija, skriveni delovi) je u [OBRADA-3D](OBRADA-3D.md).

Izvori, po brojevima u zagradama: [1] [Utsubo, 100 saveta](https://www.utsubo.com/blog/threejs-best-practices-100-tips), [2] [ThreeJS-Optimization-List](https://github.com/sboez/ThreeJS-Optimization-List), [3] [dev.to, 4 tehnike](https://dev.to/didof/optimizing-threejs-4-key-techniques-4lad), [5] [threejsresources](https://threejsresources.com/guides/performance-optimization), [6] [Codrops](https://tympanus.net/codrops/2025/02/11/building-efficient-three-js-scenes-optimize-performance-while-maintaining-quality/), [8] [Abratabia](https://www.abratabia.com/threejs/performance.php), [9] [MDN, WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices), [10] [Discover three.js, saveti](https://discoverthreejs.com/tips-and-tricks/), [11] [three.js forum, stotine likova sa kostima](https://discourse.threejs.org/t/optimization-of-large-amounts-100-1000-of-skinned-meshes-cpu-bottlenecks/58196), [12] [NotBlox, PERFORMANCE](https://github.com/iErcann/NotBlox/blob/main/PERFORMANCE.md), [13] [PlayCanvas, smernice](https://developer.playcanvas.com/user-manual/optimization/guidelines/), [14] [gltfpack](https://github.com/zeux/meshoptimizer/blob/master/gltf/README.md), [15] [gltf-transform CLI](https://gltf-transform.dev/cli), [16] [jvinhit, sabijanje glTF-a](https://jvinhit.github.io/blog/threejs-16-gltf-compression-draco-meshopt-ktx2/), [17] [Needle, optimizacija](https://engine.needle.tools/docs/how-to-guides/optimization/). Nedostupni automatskom čitanju: dva članka sa Medium-a (Kazuki Miyazaki, Akshay Pachouri) traže prijavu, hyperyond se ne razrešava (DNS), a priručnik three.js crta tekst tek skriptom.

Redosled rada: prvo ono što najviše smanjuje bajtove i trouglove (modeli, pa sabijanje, pa učitavanje po potrebi), a sitne mere kasnije.

## Merenje

Ništa se ne optimizuje bez merenja pre i posle [1, 8]: pretpostavljen uzrok često nije pravi, kao kad je usporenje likova zapravo dolazilo od fizike [11]. Da li kadar koči procesor ili grafička kartica, pokazuje `scene.overrideMaterial` prostim materijalom: ako sličica u sekundi poraste, koči kartica [10].

| Šta | Kako se ovde meri |
|---|---|
| Megabajti pre Starta | `npm run load-size -- <igra>`; `LOAD_SIZE_FILES=20` dodaje najveće fajlove ([TESTING](TESTING.md)). |
| Trouglovi i pozivi za crtanje | `renderer.info.render` u probe-u, a čiji su, pokazuje sakrivanje grupe ([TESTING](TESTING.md#smoke-i-probe)) [1, 5, 6]. |
| Spora veza i telefon | probe sa `--slow=1600 --touch --size=390x844`. |
| Curenje memorije | `renderer.info.memory` se posle zatvaranja igre vraća na početnu vrednost [5]; ovde to čuva [leaks.spec](../tests/smoke/leaks.spec.js). |

Telefon češće pada zbog memorije nego zbog sporog crtanja [5].

## Učitavanje

- **Ograničenje veličine.** Glavni model do oko 2 MB, sve pre Starta do 5 MB [5]; ostalo se učitava u igri, pre nego što zatreba, i za animacije po [EN-02](PLAN.md#en-02).
- **GLB umesto FBX-a** gde je moguće [1, 2]; FBX likovi ostaju dok ih ne zameni proveren GLB.
- **Sabijanje geometrije Draco-om** (`KHR_draco_mesh_compression`) jednom, ručno, sa `GLTFLoader.setDRACOLoader` [1, 5, 6, 16, 17]. Draco vraća iste 32-bitne brojeve i ne dira čvorove; meshopt iz gltf-transform-a kvantizuje tačke i za to menja matrice čvorova, pa bi pomerio osu elise i točka, a meshopt bez gubitka nije manji od samog gzip-a. Dekoder (oko 100 KB preko mreže) stiže tek sa prvim sabijenim modelom. Draco ne sabija animacije, pa GLB fajlovi samo sa pokretima ostaju kakvi su. Ni gltfpack ni gltf-transform ne čitaju FBX [14, 15], pa FBX likovi dobijaju sabijanje tek kao proveren GLB.
- **Redosled obrade** jednog GLB-a: `inspect` (da li je težak zbog geometrije, tekstura ili poziva), `dedup`, `prune`, `weld`, `resize`, teksture, pa sabijanje geometrije poslednje i samo jednom; original se čuva [15, 16]. `resample` bez gubitka briše suvišne ključne kadrove animacija [15].
- **Manje podataka po temenu**: zavarivanje, bez nekorišćenih atributa (tangente, boje, drugi UV) [1]; to rade skripte iz [OBRADA-3D](OBRADA-3D.md#obavezne-optimizacije).
- **Keš.** GitHub Pages šalje gzip i keš od 10 minuta [1].
- **Dinamički `import()`** teškog koda, kao ammo.js, tek kad zatreba [1, 3]; radi i bez bundlera.
- **Prevođenje šejdera iza ekrana učitavanja**: `renderer.compileAsync(scene, camera)` pre Starta, da prvi kadri ne zastanu [1, 5]. Stavka je u [EN-03](PLAN.md#en-03).
- **KTX2/Basis** smanjuje memoriju grafičke kartice 4–8 puta, ali ne i preuzimanje; samo ako telefon ostaje bez memorije [1, 5, 6, 8]. WebP i AVIF smanjuju samo preuzimanje, a u memoriji kartice su puna slika [16, 17]. KTX2 traži `KTX2Loader.detectSupport(renderer)`, inače teksture tiho izostanu [16].
- **Šejderi se prevode paralelno** kad se svi pokrenu pre provere (`KHR_parallel_shader_compile`), što `compileAsync` koristi [9].

## Geometrija i pozivi za crtanje

- **Budžet za telefon**: oko 100 poziva za crtanje i 100.000 trouglova po kadru [1, 5]; izvori se razlikuju, pa [6] dozvoljava i nekoliko stotina poziva, a [12, 13] 100–200 za slabe telefone.
- **Sakrivanje umesto uklanjanja**: `visible = false` ili `Layers` za grupe, jer dodavanje i uklanjanje iz scene košta više [10].
- **InstancedMesh** za isti oblik i materijal ponovljen mnogo puta [1, 5, 6, 8]; ovde jele u [trees.js](../core3d/geometry/trees.js) i delovi u [InstancedParts](../core3d/assets/InstancedParts.js). Smanjuje pozive, ne trouglove, i ne radi za lik sa kostima. Posle pomeranja kopija ide `instanceMatrix.needsUpdate` i `computeBoundingSphere()`.
- **Spajanje statične geometrije** po delu scene i materijalu, nikad cele scene u jedan komad, jer se tada ne odseca ništa izvan kadra [1, 5, 6, 8]; ovde je teren Oštrelja jedan komad, a šuma ima sve jele u kadru ([EN-03](PLAN.md#en-03)).
- **Odsecanje izvan kadra** ostaje uključeno (`frustumCulled`); liku koji ivicom ekrana nestaje pre vremena povećava se sfera granica [1, 5, 6, 8].
- **LOD** daljinom: svaki nivo 50–80% manje trouglova; smanjuje trouglove, ne pozive, pa ide uz InstancedMesh [1, 5, 6, 8]. Daleki likovi kao slike su vrsta LOD-a ([EN-03](PLAN.md#en-03)).
- **Statični predmeti**: `matrixAutoUpdate = false` posle jednog `updateMatrix()` [1, 5], kao [Corpses](../core3d/actor/Corpses.js).
- **Pogađanje (raycast)** samo na malom spisku ili prostijim oblicima [1, 5, 8].

## Likovi sa kostima

- **Kosti koče procesor, ne karticu**: kod stotina likova najveći deo kadra odlazi na `AnimationMixer.update`, `updateMatrixWorld` svih kostiju i `Skeleton.update` [11]. Trošak raste sa brojem kostiju puta brojem likova; za telefon se pominje oko 30 kostiju [11], a naši likovi imaju 60–110.
- **Ređe animiranje dalekih likova**: mikser se pokreće svakog 2.–4. kadra sa sabranim `dt`; na 3–4 razlika se jedva vidi, na 12 seckanje [10, 11]. Da i kosti preskoče rad, potreban je `bindMode = 'detached'` i ručno ažuriranje korena kostura [11].
- **Zajednički kostur po pokretu** za mnogo istih likova u istom pokretu: jedan kostur po klipu umesto po liku [11]; daleki likovi kao slike su jeftinija zamena ([EN-03](PLAN.md#en-03)).
- **Granice lika** se ne računaju u svakom kadru; dovoljna je stalna, nešto veća sfera [13, 17].

## Materijali i teksture

- **Veličina teksture po veličini na ekranu**: 512 za male predmete, 1024 za ostalo, 2048 samo za glavni model; 2048 sa mipmapama zauzima oko 22 MB memorije [1, 5, 8]. Ovde 256 i 512, po [OBRADA-3D](OBRADA-3D.md#obavezne-optimizacije).
- **Deljenje materijala**: isti materijal, ne kopija po meshu, i atlasi tekstura [1, 5, 6, 8].
- **Prozirnost**: lišće i slama kao `alphaTest` (MASK), ne prozirno; prozirnih površina malo [1]. Isto je u [OBRADA-3D](OBRADA-3D.md).
- **Svetla se ne dodaju i ne uklanjaju u igri**, jer se šejderi tada prevode ponovo; gase se sa `visible = false` ili jačinom 0 [1, 2, 10].

## Crtanje

- **Gustina piksela** ograničena: ovde 2, a na dodirnom ekranu 1,5 ([Scene3D](../core/Scene3D.js)) [1, 5, 6, 8].
- **Antialiasing** se gasi kad je gustina piksela veća od 1 [1, 2, 5]; [10] ipak nalazi da je ugrađeni MSAA jeftin i na slabim telefonima, a FXAA i SMAA skuplji. Ovde je uvek uključen, pa je provera na telefonu stavka u [EN-03](PLAN.md#en-03).
- **Svetla**: što manje, hemisferno i jedno usmereno [1, 2, 6].
- **Senke** samo na važnim predmetima, mapa 512–1024 na telefonu, uzak okvir kamere senke; statične senke sa `shadowMap.autoUpdate = false` i `needsUpdate` samo kad se nešto pomeri [1, 5, 6, 12]. Svaki predmet koji baca senku crta se još jednom za usmereno svetlo, a za tačkasto šest puta [10, 12, 13]; zato senku bacaju bliski likovi, a daleki je samo primaju. Ovde je mapa 512 ([light.js](../core3d/light.js)).
- **Obrisi i drugi prolazi preko celog ekrana** koštaju svaki piksel; na telefonu ih nema ([drawsOutlines](../core/Scene3D.js)) [1, 5, 6, 8].
- **Manje sličica u sekundi** na sporom uređaju ispituje [EN-03](PLAN.md#en-03); petlja već staje kad je kartica skrivena ([PausePolicy](../core/PausePolicy.js)) [1, 3, 5, 6].
- **Bez novih objekata u svakom kadru**: privremeni vektori se ponovo koriste, a meci i čestice uzimaju iz bazena [1, 2, 5, 8].

## Memorija

- `dispose()` geometrija, materijala, tekstura i render targeta kad se uklone, jer uklanjanje iz scene ne oslobađa grafičku memoriju; deljeno se oslobađa tek kad ga niko ne koristi [1, 3, 5, 6, 8]. Ovde to radi `disposeScene` u [Scene3D](../core/Scene3D.js) na kraju igre.

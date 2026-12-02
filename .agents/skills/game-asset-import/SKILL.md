---
name: game-asset-import
description: "Uvozi u Partisan Games preuzet ili nacrtan 2D i 3D asset, kao avion, vozilo ili lik: smeštaj, priprema, merenje, stvarni podaci i vrednosti igre, priča u katalogu i provere. Koristi kad vlasnik doda model u Downloads ili Codex preda nov art. Ne koristi za precrtavanje tekstura, za to su game-actor-art-2d i game-actor-art-3d."
---

# Uvoz asseta u projekat

Ovo je redosled koraka; pravila su u odeljcima na koje koraci vode, i ona važe.

## 1. Izbor i smeštaj

Za nemačke likove i posade pre prihvatanja istorijskog izgleda obavezno pročitaj [bazu nemačkih uniformi u Jugoslaviji](../../../docs/UNIFORME.md). Proveri datum, organizaciju/rod, jedinicu ako je poznata, ulogu i odgovarajući vizuelni izvor; naziv preuzetog modela nije dokaz uniforme. Potrebno precrtavanje radi odgovarajućom art veštinom. Opis uniforme u katalogu sledi [ugovor kataloga](../../../docs/KATALOG.md#uniforma-i-pripadnost): ono što se na liku vidi, jedinica samo uz vidljive oznake, a jedinice sličnog kroja u `candidates`.

Prikaz uporedi sa odgovarajućom uniformom i činom, bez korišćenja visokog oficira kao uzora za običnog vojnika. Ako uvoz dopunjuje mapu, sliku poveži sa postojećim unosom uniforme prema [pravilima mape](../../../docs/UNIFORME.md#pravila-mape); ne pravi novu grupu po poreklu, jedinici ili činu. Svaka slika čuva svoje poreklo i pouzdanost; istorijska obrazloženja ostaju u [istraživanju](../../../docs/references/ww2-yu/nemacke-uniforme/istrazivanje.md).

1. Od više preuzetih verzija istog modela uporedi trouglove, slike, odvojene delove i izgled, pa uzmi onaj sa najvećim kvalitetom za najmanje trouglova, kako izgleda u igri, koji odgovara periodu i ulozi. Pregled iscrtaj u Blenderu. Različiti oblici iste vrste, kao vrbe ili vagoni, nisu verzije: uvezi sve, da ih igra koristi naizmenično.
2. 3D model sačuvaj u folder nazvan po modelu: avioni idu u [aircraft](../../../assets/models/aircraft), ostalo u odgovarajuću vrstu pod `assets/models`. U folder idu `model.glb`, `preview.png` i kratak `README.md`. README navodi trouglove i veličinu, autora i izvornu stranicu iz metapodataka modela, i da li je model u igri, katalogu ili rezervi. Uz pripremljeni 2D art čuvaj izvor i ponovljivu pripremu, kao u [game-ready](../../../docs/ART.md#izvori-i-priprema).
3. Proceni trošak modela u sceni koja ga koristi: trouglove, materijale, pozive za iscrtavanje i veličinu tekstura, prema tome koliko se primeraka vidi odjednom. Dozvoljene su samo optimizacije koje ne menjaju oblik:
   - smanjenje slika, [pripremom](../../../scripts/shrink-glb-textures.py);
   - slike FBX i OBJ modela u WebP, [pripremom](../../../scripts/model-textures-webp.py) nad folderom modela: fotografija sa gubitkom, pixel art bez gubitka, original se briše, a MTL se preusmerava; FBX ostaje kakav jeste, jer [učitavač](../../../core3d/loaders.js) traži WebP svake slike;
   - spajanje delova sa istim materijalom, kao [optimizacija figura](../../../core3d/assets/optimizeGeometry.js);
   - uklanjanje duplikata i mapa koje se ne koriste.

   Trouglovi preuzetog modela se ne smanjuju (vidi [3D avione](../../../docs/ART.md#avioni)); pretežak model zameni lakšim. Trošak pre i posle uporedi istom merom i upiši u README.
4. I 2D slika se optimizuje, takođe bez menjanja izgleda. Čuva se kao lossless WebP ([pravilo](../../../docs/ART.md#izvori-i-priprema)). Razlučivost odgovara izvornoj razmeri njene grupe igara: nije veća nego što ijedna igra crta, a ni manja od toga ([razmera](../../../docs/ART.md#razmera)). Prazne ivice se seku samo uz očuvanje sidrišta, oslonca i mera tela. Kadrovi istog aktera idu u jedan atlas, sa providnim razmakom oko ćelija. Veličinu fajla pre i posle uporedi i upiši uz izvor.

## 2. Merenje i razmera

1. Smer nosa, veličinu i delove meri u three.js, onako kako ih igra učitava, a ne samo u Blenderu (vidi [3D avione](../../../docs/ART.md#avioni)).
2. Razmeru odredi po pravilima [razmere](../../../docs/ART.md#razmera): telo je stvarne veličine, a bombarderi Ratweek-a imaju raspon krila 0,585 stvarnog.
3. Pokretne delove, poput elisa i gusenica, poveži u zajedničkom prikazu tako da se pomeraju oko svoje ose.
4. Model već pripremljen u metrima opiši sa `scale: 1`: bez `size` ili `scale` [učitavač](../../../core3d/loaders.js) svaki model smanjuje ili uvećava na visinu od 2 m.
5. Nepokretan model iz FBX-a ponekad nosi prazan kostur (`skin` sa jednim ili dva zgloba): kopija kroz `clone(true)` tada se crta uspravno ili van mesta, kao platforma voza. Ukloniti `skin` i `JOINTS_0`/`WEIGHTS_0`, pa okret koji je nosio kostur preneti na koreni čvor i izmeriti model u three.js ([platforma](../../../assets/models/vehicle/train/narrow-flatcar/README.md)). Blender to ne otkriva, jer kostur crta ispravno.
6. Lik za rigovanje u Mixamo-u mora biti jedan mesh bez kostura, visok oko 1,7 m, licem napred (Blender `-Y`) i sa stopalima u ishodištu. Likovi izvučeni iz igara često su visoki par centimetara, okrenuti bočno, rasparčani ili već imaju svoj kostur, pa ih Mixamo odbija. U Blenderu ukloniti kostur i prazne objekte, primeniti transformacije, spojiti delove, okrenuti i skalirati lik, pa izvesti FBX sa ugrađenim teksturama (`path_mode='COPY'`, `embed_textures=True`). Pre slanja proveriti snimkom spreda i sa strane. Rigovan lik iz Mixamo-a može se doraditi u Blenderu (uvoz sa `ignore_leaf_bones`, bez animacije, izvoz bez listova kostiju): kosti tada miruju u T-pozi umesto A-poze, a animacije igre rade isto. Izvoz Blendera upisuje boju materijala i kao `SpecularColor`, pa ga three.js crta izbledelo, a Mixamo ponekad dodatnu teksturu veže kao providnost (`TransparencyFactor`, lik je nevidljiv); oba se ispravljaju alatom [fbx-patch.py](../../../scripts/fbx-patch.py), sa odsjajem i sjajem iz originala. Zasebne komade savremene opreme i njihovu odeću ženskih likova sređuje [prepare-partisan-women.py](../../../scripts/prepare-partisan-women.py): seče opremu po komadima mesha i prebojava odeću na teksturi, po delovima tela iz kostura; njene tehnike i zamke su u [doradi 3D likova](../../../docs/3D-DORADA.md). Lik rigovan u drugoj visini tone u tlo ili lebdi, jer zajedničke animacije pomeraju kukove u centimetrima lika od oko 1,7 m: pre rigovanja ga svesti na 1,7 m. Ako se rigovan lik smanjuje u Blenderu, kosti i kožu treba smanjiti zajedno, a kostima postaviti oba kraja iz zapamćenih položaja, jer je glava povezane kosti rep roditelja. Mixamo upisuje sjaj u stari `Specular`, koji Blenderov izvoz gubi; `specular` u `TRIM` je ta vrednost (0 kada je crn). Pogrešan kroj odeće (bretele, goli struk) ne popravljaj ni farbanjem kože ni dodatim slojem odeće, oba izgledaju loše; potreban je drugi model.
7. Posle pretvaranja FBX-a u GLB pročitati materijale u GLB-u. Blender izostavlja `metallicFactor` kad je metalnost 0 u čvoru koji nije povezan, a glTF tada podrazumeva 1, pa je model u igri crn. Uvoznik FBX-a vezuje alfu teksture u svaki materijal, pa neprozirnim materijalima alfu treba odvezati; lišće nacrtano na crnoj podlozi bez alfe dobija masku iz boje, kao [vrba](../../../assets/models/nature/trees/willow-15/README.md).

## 3. Podaci i vrednosti igre

Vozilo ili avion dobija stvarne podatke i svoje vrednosti igre ([obavezan korak](../../../docs/ART.md#završetak-posla)):

- masu, najveću brzinu i naoružanje iz izvora, sa `source` i `note`, u [modelStatistics](../../../core/gameplay/modelStatistics.js), koji prikazuje [stranica statistika](../../../pages/statistike.html); pravila su u [STATISTIKE](../../../docs/STATISTIKE.md);
- brzinu, izdržljivost, vatrenu moć i bombe izvedene iz tih podataka, u [modelPerformance](../../../core/gameplay/modelPerformance.js), da se modeli razlikuju u igri.

Vrednost koje nema u izvoru se izostavlja, ne izmišlja.

## 4. Katalog i igra

1. Napravi opis modela i priču u katalogu pre ulaska u igru, po [pravilima kataloga](../../../docs/KATALOG.md#dodavanje-priče). Svako stanje mora moći da se uključi dugmetom, a letelica leti u mestu.
2. Kada asset ulazi u igru, poveži isti resurs u svim potrošačima ([obavezan korak](../../../docs/ART.md#završetak-posla)). Tekst koji igrač vidi, poput naziva u izboru, prvo predloži vlasniku.

## 5. Provere

1. Posle dodavanja, premeštanja ili brisanja modela obnovi art katalog: `python -B scripts/build-art-catalog.py`.
2. Pokreni `node scripts/check-project.js` i testove kataloga i modela koje izmena dotiče, uključujući pokrivenost kataloga i učitavanje opisa modela.
3. Vlasniku daj adresu priče u katalogu (`http://localhost:8080/pages/catalog.html#...`) i reci šta nisi video na ekranu.

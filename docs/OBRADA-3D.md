# Obrada 3D modela

Kako se preuzet 3D model sređuje za igru: koje optimizacije prolazi svaki model, kako se prepoznaju i ispravljaju česte greške preuzetih modela i kako se dorađuju rigovani likovi. Redosled koraka uvoza vodi [veština za uvoz](../.agents/skills/game-asset-import/SKILL.md), a pravila izgleda [ART](ART.md#3d).

- **Upis.** Svaki nov postupak ili ispravka upisuje se ovde kao opšti postupak, sa skriptom koja ga radi i testom koji ga hvata. Izmereni rezultat pojedinog modela ide u njegov README.
- **Snimci.** Snimke iz Blendera i probe agent gleda samo uz vlasnikovo odobrenje ([pravila rada](DOCS.md#rad-agenata)); bez njega izgled čuva merenjem i proverama skripta.

**Pojmovi.** *Crtanje* je jedan poziv grafičkoj kartici: svaki materijal svakog dela je jedno crtanje, a telefon najteže podnosi njihov broj. *Teme* je tačka modela, a trougao spaja tri temena. *UV* je mesto na slici odakle trougao uzima boju. *Čvor* je imenovan deo u fajlu modela, koji igra može da pomera (elisa, točak). *Normala* je smer površine u temenu, po kom se računa svetlo. *Decimacija* je smanjenje broja trouglova. *Linearna* i *sRGB* boja su dva zapisa iste boje; pogrešno pročitan zapis čini model tamnim ili bledim.

## Obavezne optimizacije

Svaki uvezen model ih prolazi ovim redom; nijedna ne menja oblik ni izgled.

1. **Slike na najviše 512 px** ([priprema](../scripts/shrink-glb-textures.py), koja i Draco GLB smanjuje bez raspakivanja); ponavljajuća tekstura (kamen, malter, crep) i na zgradi, a atlas zgrade sa prozorima i vratima najviše 1024 px, uz poređenje snimaka pre i posle.
2. **Jedan materijal za komade koji izgledaju isto**, jer je svaki materijal posebno crtanje. GLB ih spaja [skriptom](../scripts/glb-merge-materials.py). FBX ih spaja sa `fbx-patch.py --merge`, samo za komade iste slike koje nijedna varijacija, oznaka ni test ne razdvaja po imenu ([pravilo za likove](#geometrija-trim)). FBX vozilo iz jednog dela, čije slike UV pokriva svaku tačno jednom (od 0 do 1), dobija sve slike u jednom atlasu i jedan materijal (`fbx-patch.py --atlas ime.webp`), pa je jedno crtanje; izgled se poredi Blender snimcima pre i posle iz četiri ugla. Slika koja se ponavlja (UV van 0–1) ne može u atlas.
3. **Spojeni delovi.** Model bez pokretnih delova dobija `mergeStill: true` u opisu, pa [učitavač](../core3d/loaders.js) sam spaja delove bez kostiju po materijalu; lik se spaja posle izgleda ([optimizacija](../core3d/assets/optimizeGeometry.js)). Bazen aviona ne koristi `mergeStill`, pa se avion iz mnogo delova spaja u samom fajlu, u jedan deo po materijalu ([skript](../scripts/glb-merge-meshes.py)). Elisa koju igra okreće ostaje svoj deo: navodi se imenom čvora u fajlu (sa tačkom, koju three.js briše iz imena), a njeni podaci se prepisuju u njene bafere, jer bi deljeni bafer zadržao i podatke spojenih delova.
4. **Spojena temena** ([skript](../scripts/glb-weld.py)): temena jednaka bajt po bajt u svim podacima postaju jedno, a broj trouglova se ne menja. Skript pre upisa proverava da svaki ugao svakog trougla ostaje isti i ne dira fajl koji ne bi bio manji. Pristupnik (accessor) koji čita deo deljenog bafera dobija svoj bafer, jer bi deljeni zadržao i bajtove izdvojenih ili obrisanih delova. Većina modela sa Sketchfab-a već deli temena, pa je dobitak mali.
5. **Bez duplikata i slika koje se ne koriste.** FBX [čišćenje](../scripts/fbx-prune.py) briše temena koja nijedan mnogougao ne koristi, spaja temena istog mesta i istih težina kostiju i čuva svaku normalu i UV jednom (normalu na hiljaditi deo, UV na desetinu teksela slike od 1024); mnogouglove ne seče, jer three.js četvorougao i mnogougao seče drugačije nego lepeza iz prvog ugla. Posle njega [olakšanje](../scripts/fbx-lighten.py) baca listu ivica i Mixamo snimak poze u dva ključa, koji lik ne pušta jer pokrete učitava iz svojih fajlova. Tako je 65 FBX modela palo sa 16,1 na 11,1 MB; da se crta isto, potvrđuje [poređenje](../scripts/fbx-compare.mjs) svakog ugla, težina i položaja kostiju sa originalom, učitanim FBXLoader-om. GLB gubi UV skupove posle prvog koje nijedna slika ne čita i tangente dela bez normal mape ([skript](../scripts/glb-unused-attributes.mjs)), jer ih three.js ipak šalje grafičkoj kartici; Opel Blitz je tako pao sa 357 na 320 KB.
6. **WebP, posle svih slika**, jer skripte koje boje, smanjuju slike ili lepe oznake pišu PNG. Slika do 256 boja ostaje bez gubitka, kao pixel art, ali senke i jednobojna boja vozila takođe imaju malo boja: takva slika ide sa gubitkom (kvalitet 90) kad nijedan njen piksel ne odstupa više od 12 od 255, a oštre oznake i pixel art odstupaju i po 70. GLB dobija WebP u samom fajlu ([skript](../scripts/glb-textures-webp.py), `EXT_texture_webp`). Slike FBX i OBJ modela postaju WebP fajlovi u folderu modela ([priprema](../scripts/model-textures-webp.py)): fotografija sa gubitkom, pixel art bez gubitka; original se briše, a MTL se preusmerava. FBX sa ugrađenim slikama prolazi [olakšanje](../scripts/fbx-lighten.py): slike izlaze u WebP fajlove pored modela (najviše 1024 px), jer bi ih učitavač inače dekodirao iz samog FBX-a, tačke, normale, UV i težine prelaze u 32-bitne brojeve, kakve crta grafička kartica, spisak ivica, koji three.js ne čita, odlazi, a svi nizovi se sabijaju; skripte koje čitaju ugrađene slike uzimaju model iz Git istorije. [Učitavač](../core3d/loaders.js) traži WebP svake slike. U unit testovima [postavka](../tests/unit/setup/register.js) odgovara na proveru WebP-a kojom GLTFLoader počinje, inače test čeka zauvek.
7. **Draco, poslednji** ([skript](../scripts/glb-draco.mjs)): geometrija GLB-a se sabija na 65.536. deo veličine dela za tačke i UV i 4.096. za normale, a čvorovi, materijali, slike i animacije ostaju. Python skripte čitaju samo nesabijen GLB, pa fajl pre njih prolazi `node scripts/glb-draco.mjs --undo model.glb`, a posle ponovo sabijanje. Da se crta isto, potvrđuje [poređenje](../scripts/glb-compare.mjs) sa originalom: čvorovi na istom mestu, isti broj trouglova i materijali i svaki ugao sa normalom, UV i težinama; trougao tanji od preciznosti, koji Draco izbaci, ne crta ništa. U unit testovima [postavka](../tests/unit/setup/draco.js) raspakuje Draco bez pregledača.

### Smanjenje trouglova

Model u `.gltf` sa posebnim `.bin` i slikama prvo se pakuje u jedan GLB, jer skripte rade nad GLB-om; opis modela tada učitava `model.glb`, a stari fajlovi se brišu. Svaka optimizacija se proverava snimcima iz kataloga pre i posle (`npm run probe -- catalog/<adresa> shot`, i izbliza `wheel:-600`), uz staru verziju fajla vraćenu iz Git-a samo za snimak.

Svaki model se pojednostavljuje koliko može bez promene izgleda (vlasnik), što dokazuju snimci pre i posle; decimira se [skriptom](../scripts/glb-decimate.py) u Blenderu, koja menja samo geometriju; čvorovi, imena, materijali i slike ostaju.

- **Lik sa kostima u FBX-u** se decimira [svojim skriptom](../scripts/fbx-decimate.py): Blender smanjuje mesh, a u fajl se upisuju samo nova geometrija i težine kostiju, jer Blenderov izvoz menja senčenje. UV i normale uglova prolaze kroz smanjenje kao UV mape, pa šavovi i oštre ivice ostaju, a materijal svakog trougla kao Blenderov indeks materijala; bez toga lik sa više materijala dobija tuđe teksture po telu. Lik od više delova (Radnik) gubi isti udeo svakog, a delove ispod 300 trouglova ostavlja cele, jer bi ih smanjenje prvo pokvarilo; zato Radnik podnosi manje, 7.000 na 5.000, a na 3.500 mu se kvare lice i cipela. Nikoletina je sa 13.382 pao na 7.000, a zatim sa Kočom na 3.500 trouglova bez razlike na snimcima izbliza, u hodu i na četniku sa šubarom napravljenom na njemu; poredi se i u različitim trenucima pokreta, jer snimci uhvate drugu fazu animacije. Isti skript decimira i FBX predmet bez kostiju, a mnogouglove prvo seče na trouglove kao three.js ([skript](../scripts/fbx-triangles.mjs)), jer lepeza iz prvog ugla crta udubljen mnogougao ili savijen četvorougao drugačije (Berthieru je zatvarala branik okidača i pre ikakvog smanjenja): Kar98k je sa 1.268 pao na 1.000 bez vidljive razlike, dok na 700 cevi i nišan gube oblik, jer ivice tvrdih predmeta brzo popuštaju. Granice oružja izmerene snimcima iz kataloga (trouglovi kako ih katalog broji): Berthier 2.327 na 1.618, MG 42 1.836 na 1.450, bacač plamena 1.562 na 1.100, revolver 1.055 na 1.000, Kar98k 1.000 na 993, kašikara 464 na 420, Bren 3.984 na 2.629, Sten 3.743 na 3.405, MG 34 1.400 na 1.272, bomba s drškom 752 na 604, minobacač 4.880 na 3.145; topovi FK 96 1.372 na 1.118, Flak 18 7.933 na 7.589, Flak 88 1.691 na 1.656, Flakvierling 2.259 na 1.929, M1A1 3.295 na 2.763, Škoda 8.155 na 6.148, poljski top 4.704 na 3.574 (olupina 3.457; oštećen ostaje ceo, jer igra traži da bude tačno veličine čitavog, a smanjen je bio kraći za milimetar na vrhu cevi). Prvo popuštaju sitni obli delovi (zavrtnji, točkići, karike, vrh šipke), pa ih smanjenje čuva ili štedi više od velikih ravnih delova; tačke na ivicama kutije modela ostaju, jer katalog i ruke hvataju oružje po njoj, pa bi i mala promena kutije pomerila ceo model. Isti skript smanjuje i FBX zgradu ili vozilo bez kostiju; mesh bez normala, kome ih three.js računa ravne po trouglu, ostaje bez njih. Snimci su odbili brvnaru, kojoj se posle smanjenja menja senčenje brvana, i vojni kamion, kome se kidaju tanki lukovi cerade, a prihvatili He 111 (8.207 na 5.000) i Ruševinu zgrade (8.485 na 6.000; na 4.500 gomile cigala gube komade).
- **Deo lika zamenjen novim oblikom.** [build-chetnik-lowpoly.py](../scripts/build-chetnik-lowpoly.py) pravi novog lika od postojećeg FBX-a bez Blenderovog izvoza: trouglove dela (šlem) prepoznaje po mestu na slici i visini, briše ih sa njihovim temenima, dodaje kapu iz parametarskog oblika sa UV-om na oslobođenom mestu slike i težinom 1 na kosti glave, a ostatak mesha, kostur i klipove ostavlja bajt po bajt. Pre toga proveriti otvorene ivice: lowpoly Nemac ispod šlema nema potiljak, pa traka kape mora da siđe ispod otvora glave, inače se kroz glavu vidi.
- **Gvožđe na ploči.** Ograda ili rešetka od mnogo šipki postaje ravna ploča sa slikom šipki, providnom između njih, kao zidovi drvenog vagona: balkonska ograda ruševine je sa 5.490 pala na 16 trouglova ([skript](../scripts/bake-balcony-rail.py)). Ploča je od dve strane okrenute leđima, a model se učitava sa `alphaTest`.
- **Garež na ruševini** ([skript](../scripts/glb-soot.py)) peče se u sliku: najtamnije iznad otvora, manje pored njih i uz polomljene vrhove, i blago neravno po svemu. Radi samo na slici koju model koristi po jednom (provera preklapanja UV-a), pa ruševine sa slikom koja se ponavlja traže drugi put. Slaba garež se u katalogu ne vidi, iako je slika tamnija: proverava se snimkom iz kataloga.
- **Prvo skrivene strane** ([skript](../scripts/glb-without-hidden.py)): trougao iz čije nijedne tačke zrak ne izlazi iz modela leži u drugom delu ili na njemu, pa odlazi bez promene izgleda. Kod preuzetih vagona to je bilo 3–20 % trouglova, kod Ju 52, magacina Crvenog krsta i sanduka municije 27–56 %, bez vidljive razlike; ne traži odobrenje kao decimacija, jer ne menja ono što se vidi.
- **Granice decimacije** mere najgore uglove: pomeranje slike na malim delovima, kao postoljima vagona, odbija ceo model. Tada se probaju labavije (`--texels 1 --shading 3 --tolerance .004`), a odlučuju snimci pre i posle iz kataloga, izbliza: kod Drvenog vagona su pokidale okvir vrata i daske, pa je ostala stroga decimacija; Rudnom vagonu razvukle su sliku preko jednog kraja, a kod Četvoroosovinskog trouglovi prelaze preko šavova slike, pa njih dvoje nisu decimirani. Model se zato gleda sa svih strana, ne samo sa jedne.

- Svaki deo se probno smanjuje, od ciljnog udela ka celom, i prihvata se prvi korak kod kog oblik, slika i normala na skoro svakom originalnom uglu ostaju u granicama koje skript drži, bez trougla razvučenog preko šava slike.
- Staklo (`alphaMode: BLEND`) i sasvim mali delovi ostaju celi.
- Labavije granice daju vidljive greške: tačkice gde staklo leži preko okvira, iskrivljene oznake na slici i odsjaje na ivicama krila.
- Normale se ne dodeljuju iznova, ni po najbližem originalnom uglu, jer to pravi fasete ili nove odsjaje; jedini lek je blaži korak.
- Pre upisa se porede Workbench snimci pre i posle iz četiri ugla, i izbliza gde se delovi preklapaju, sa senčenjem po normalama temena, kao u igri, a ne po ravnima trouglova.
- Dobitak je skroman: model bogat nalepnicama ili oblinama često ostaje skoro ceo.

## Česte greške preuzetih modela

Poređane po onome što se vidi na modelu.

### Model je taman ili crn

- **FBX bez slika iz Blendera.** Prepoznaje se po `SpecularColor` jednakom `DiffuseColor`, kad boje nisu skoro crne. Boje su linearne, a three.js ih čita kao sRGB, pa se upisuju u sRGB (`fbx-patch.py --set MATERIJAL:DiffuseColor=…`). Pre toga pretražiti kod za postojeću ispravku istog modela pri učitavanju i ukloniti je, inače se boja ispravi dvaput i izbledi. [Test vozila](../tests/unit/ww2Vehicles.test.js) hvata samo skoro crne modele, merenjem svetline po površini.
- **glTF sa Sketchfab-a bez `metallicFactor`.** glTF tada podrazumeva 1, a plavi kanal `metallicRoughnessTexture` nosi metalnost, pa model izgleda kao taman metal: `metallicFactor` se postavlja na 0. Materijal sa `KHR_materials_pbrSpecularGlossiness`, koji three.js ne podržava, pretvara se u metallic-roughness: difuzna slika postaje `baseColorTexture`, metalnost 0.
- **GLB pretvoren iz FBX-a.** Blender izostavlja `metallicFactor` kad je metalnost 0 u čvoru koji nije povezan, pa je model u igri crn; posle pretvaranja se zato čitaju materijali u GLB-u. Uvoznik FBX-a vezuje alfu slike u svaki materijal, pa je neprozirnim materijalima treba odvezati.
- **Slike FBX-a u podfolderu `textures`**, kakav donosi Sketchfab: three.js ih traži samo po imenu u folderu modela, pa idu pored modela ([test](../tests/unit/assets.test.js)). Bela `SpecularColor` iz takvog izvoza čini sliku metalno sjajnom, pa se spušta na 0,1.
- **Deo bez boje temena.** three.js materijalu sa bojom temena crta crnim deo koji je nema, pa je moraju imati svi delovi modela.
- **Bele, prazne slike.** Skripta koja prepakuje bajtove GLB-a mora preneti i bajtove slika, koje nijedan pristupnik ne imenuje; prazne slike crtaju model belim, a [test sredstava](../tests/unit/assets.test.js) ih hvata.

### Model je bled ili presjajan

- **Lažan odsjaj FBX-a.** Izvoz iz Blendera i Sketchfab-a upisuje boju materijala i kao `SpecularColor`, često uz `Shininess` blizu 0, pa three.js ceo model crta sa jakim, ravnim odsjajem (Panther). Svaki FBX zato prolazi [skidanje lažnog odsjaja](../scripts/fbx-dull-sheen.py): takav materijal dobija odsjaj 0,1 i sjaj 20, kao ostala vozila. Odsjaj drukčiji od boje (metalna kokarda, cev) je nameran i ostaje.
- **SketchUp preko Sketchfab-a.** Autorove boje su upisane kao sRGB u linearni `baseColorFactor`, pa je model izbledeo; boje se vraćaju kroz `GLB_COLOURS`, sa autorovim vrednostima.
- **Fotografija okoline kao boja materijala** (nebo i voda, za odsjaj): materijal dobija, bez slike, tamni ton kamuflaže izmeren na slici trupa istog modela, a deo koji ne svetli gubi `emissiveTexture`.

### Model je ravan i ne prima svetlo

- **Slika samo u `emissiveTexture`**, preko crne `baseColorFactor`: model svetli sam od sebe. Slika se prebacuje u `baseColorTexture` sa faktorom 1 (`lit_pictures` u [paint-vehicles.py](../scripts/paint-vehicles.py)); [test sredstava](../tests/unit/assets.test.js) to hvata.
- **`KHR_materials_unlit`.** Ako slika već nosi naslikane senke (T-26), ostaje takav, jer bi osvetljen bio dvaput senčen; bez naslikanih senki proširenje se uklanja.

### Mreža linija i dvostruke površine (SketchUp)

- **Linije preko svake ivice** (materijal `edge_color…`, primitiva `mode: 1`) na svetloj boji izgledaju kao mreža; uklanja ih `without_lines` iz [paint-vehicles.py](../scripts/paint-vehicles.py). U FBX-u iz istog izvora `edge_color` mesh je prazan i ništa ne crta.
- **Lice i naličje.** SketchUp često izvozi svaku površinu dvaput, sa istim uglovima i suprotnim smerom. Polovina trouglova je tada unutar zatvorenog tela i nikad se ne vidi, a decimacija ne prolazi, jer spaja lice sa naličjem (`light 2.000 turned`). [Skript](../scripts/glb-without-backfaces.py) crta model iz mnogo pravaca, kao igra, samo lica okrenuta oku, i briše naličje koje se nijednom ne vidi; tanak lim viđen s obe strane zadržava oba. Snimci se porede i spreda, duž ose, jer tu pravci skripta ne padaju tačno, pa brisanje može ostaviti rupicu vidljivu samo duž ose.
- **Decimacija posle brisanja naličja** staje na limovima koji su zadržali oba lica: [skript](../scripts/glb-double-sided.py) ih svodi na jedno lice, u dvostranoj kopiji materijala, jer bi dvostran ceo materijal pokazao i unutrašnja lica kroz spoljna (crne mrlje). Ni tada dobitak nije siguran: decimacija koja prođe sve provere skripta može na oblom limu napraviti pruge u senčenju.
- **Izgubljene slike.** Materijal čije su slike izgubljene u izvozu crta se belim; dobija boju površine oko sebe, da se ne ističe kao fleka.

### Providni delovi i tamni uglovi

- **Slamka, lišće i resice sa `BLEND`** (plast sena u [selu](../core3d/actor/buildings/Rural.js)) dobijaju `alphaMode: MASK` sa `alphaCutoff` 0,5 i obe strane, ne `OPAQUE`: neprovidan materijal pokazuje rupe slike kao crne pruge, a `BLEND` se ne crta u redu sa ostalim modelima.
- **Model kroz koji se vidi**, kao da su delovi providni, ima delove okrenute licem unutra: u opisu dobija `doubleSide: true`, kao [bacač plamena](../core3d/actor/weaponModels.js).
- **Točak nacrtan kao slika na kvadratu** (pogonski točak Panthera) ima tamnu pozadinu čiji uglovi pri okretanju vire iz gusenice. U FBX-u pozadina, popunjena od uglova kroz tamne piksele, postaje providna u WebP-u, a model dobija `alphaTest` u opisu, kao u [ww2Vehicles.js](../core3d/actor/derived/ww2Vehicles.js). U glTF-u (materijal često nosi `masked` u imenu, jer je izvoz izgubio providnost) slika postaje PNG providan van upisanog kruga, a materijal `alphaMode: MASK` (`round_wheels` u [paint-vehicles.py](../scripts/paint-vehicles.py)). [Test vozila](../tests/unit/ww2Vehicles.test.js) proverava oba.

### Kostur koji ne treba

- **Kostur koji samo nosi delove**, gde je svako teme celo na jednoj kosti koja ga ne pomera (Sherman lowpoly sa Sketchfab-a): svaki deo sa kosturom je posebno crtanje, a `mergeStill` ga ne spaja, pa [skript](../scripts/glb-without-skin.py) skida kostur.
- **Kostur koji pomera ceo nepokretan model** (vodotoranj iz [sela](../core3d/actor/buildings/Rural.js)): `glb-without-skin.py` ga odbija, a `clone(true)` iz učitavača gubi vezu sa kostima, pa model u sceni stoji pomeren, smanjen i položen. U Blenderu se primeni modifikator kostura, kostur se obriše, model uspravi okretom oko X i izveze kao GLB; uspravnost se proverava snimkom, jer prosek temena ne kaže gde je krov.
- **Prazan kostur nepokretnog FBX modela** (`skin` sa jednim ili dva zgloba): kopija kroz `clone(true)` crta se uspravno ili van mesta, kao platforma voza. Uklanjaju se `skin` i `JOINTS_0`/`WEIGHTS_0`, okret koji je nosio kostur prenosi se na koreni čvor, a model se meri u three.js ([platforma](../assets/models/vehicle/train/narrow-flatcar/README.md)). Blender to ne otkriva, jer kostur crta ispravno.

### Delovi koje igra okreće

- **Točkovi spojeni sa vešanjem**, a koje igra okreće (kamion iz `WarDebris`), odvajaju se kao povezani komadi u svoje čvorove `Wheel_1`, `Wheel_2`… ([skript](../scripts/glb-pieces-apart.py)), jedna kutija po točku, bez osovina koje prelaze preko kutije.
- **Elise spojene u jedan deo** (B-25, Bf 110, He 111, Ju 88, P-38) odvajaju se istim skriptom, svaka u svoj `Propeller_k`, jer igra okreće deo oko sredine njegovih lopatica. Koji su komadi lopatice, pokazuje spisak povezanih komada blizu nosa sa njihovim kutijama.
- **Elisa u više čvorova.** Lopatice i kapa u zasebnim čvorovima (Bf 109 lowpoly), ili razdvojene iz dva mesha (Hs 129), skupljaju se pod jedan čvor ([skript](../scripts/glb-group-nodes.py)), inače se svaka lopatica okreće oko sebe. Elisa rasuta po čvoru za svaki materijal (SketchUp G.50) odvaja se skriptom za točkove, kad ti čvorovi stoje na istom mestu: lopatice i kapa idu u dve kutije, pa se skupljaju pod jedan čvor.
- **Elisa srasla sa trupom** u jedan komad (Bf 109 E-3) ne odvaja se, pa avion ne okreće elisu.

### Suvišni delovi i pogrešan položaj

- **Deo koji ne pripada vozilu** (raonik buldožera na Shermanu) skida se po imenu čvora ([skript](../scripts/glb-without-parts.py)), sa svim što samo on koristi. Delovi spojeni u jedan mesh (izmišljeni šiljci T-26) skidaju se kao povezani komadi unutar zadatih kutija ([skript](../scripts/glb-without-pieces.py)), sa svojim temenima, jer učitavač meri model po svim temenima, i onima koja nijedan trougao ne crta. Posle skidanja se `muzzle` meri ponovo, jer `fitVisible` centrira model po novom obimu. Koji deo je koji, vidi se na crtežu delova u boji njihove slike, iz PIL-a, bez pregledača.
- **Zakošen model** (He 70) ispravlja se uglom `angle` izmerenim od vratila elise do repa.
- **Zaokrenuti prednji točkovi** (Ford Model A) ispravljaju se u matrici svojih čvorova, ne u temenima ([skript](../scripts/glb-straight-wheels.py)): okret oko uspravne ose svodi se na najbliži pravi ugao, a sredina dela ostaje u mestu.

## Boja vozila i oznake vojske

Bojenje se ponavlja [skriptom](../scripts/paint-vehicles.py), uvek od originala iz gita; model koji skript boji iznova posle bojenja dobija i oznake iznova.

### Redosled za model bez slika

Odvajanje elise, boje (`GLB_COLOURS` u [paint-vehicles.py](../scripts/paint-vehicles.py)), spajanje materijala, spajanje delova, temena, pa senke u uglovima. Boje idu pre spajanja materijala, jer tek obojeni delovi iste boje postaju jedan materijal. Senke idu poslednje, jer [spajanje delova](../scripts/glb-merge-meshes.py) ne prima boju temena (`COLOR_0`).

### Istorijska boja

- **Izvor boje.** Model bez slika boji se istorijskom bojom svoje vojske i perioda iz [tabele boja](references/ww2-yu/nemacke-uniforme/istrazivanje.md), nikad izmišljenom: nemačka vozila *Dunkelgrau* RAL 7021 do februara 1943, *Dunkelgelb* posle; sovjetska zaštitna zelena [4BO](https://www.miniatures.de/colour-4BO-dark-green.html), bez zvanične vrednosti, blizu FS 34102. Boja se malo posvetljava po [pravilu boje vozila](ART.md#3d) (`from_afar`).
- **Svaki materijal vojske.** Boja se zadaje svakom materijalu originala koji nosi boju vojske (krila, obe strane trupa, zakrilca), ne samo trupu, inače se neobojeni spoje u zaseban materijal starog tona. Koji delovi nose materijal, vidi se na PIL crtežu sa tim materijalom u jarkoj boji. Sanduci i alat na trupu su u boji trupa, gume u gumi, gusenice i trake u čeliku, a greda za izvlačenje u drvetu (SU-85).
- **Gume, oružje, volan i sedišta** dobijaju svoj materijal u samom fajlu, svaki po jedno crtanje više. Delovi spojeni u jedan mesh odvajaju se po povezanim komadima u okviru dela, a guma po udaljenosti od ose točka, od gazećeg sloja do felne, sa prstenom do felne i rezervnim točkom. Deo koji je već svoj čvor, a pripada drugoj boji (prsten felne Forda koji je zapravo guma), samo dobija materijal te boje (`ford_wider_tyres`), bez sečenja.
- **Zapis boje.** U GLB-u je `baseColorFactor` linearan, pa se sRGB boja pretvara; FBX boje three.js čita kao sRGB.

### Prebojavanje slike

- **Slika u pogrešnoj, neutralnoj boji** (svetlosivi Panzer III izbliza) prebojava se cela: pikseli se dele po svetlini na boju i čelik, a svaki dobija istorijsku boju svoje vrste, onoliko svetliji ili tamniji koliko je bio od proseka svoje vrste, pa crtež ploča i točkova ostaje. Skript polazi od slike iz gita, da drugo pokretanje ne potamni već prebojenu.
- **Neistorijska boja u slici** (crvene pruge na T-26) prefarbava se u boju vojske iste svetline (`t26_without_red`); obeležja kao zvezda izuzimaju se pravougaonikom u pikselima. Granica je oštra: prelaz bi ostavio malo crvene, pa bi svako novo pokretanje opet menjalo sliku.
- **Sneg ili blato naslikani preko boje** (BA-64) popunjavaju se bojom okoline (`ba64_without_snow`): maska hvata piksele svetlije i sivlje od boje i gume, a popunjavaju ih proseci okolnih piksela, od bližih ka daljim. Maska se proverava na bojama zaokruženim kao u PNG-u, da drugo pokretanje ništa ne menja.
- **Čuvanje originala.** Pre prve izmene slika se sačuva pod imenom koje nijedna proba ne prepisuje, jer novi uvoz još nije u gitu.

### Senke u uglovima

Model bez slika dobija senke u uglovima, upisane u boju temena ([GLB](../scripts/glb-bake-occlusion.py), [FBX](../scripts/fbx-bake-occlusion.py) preko Blendera, koji samo čita položaje tačaka).

- Zrak iz temena koji pre dometa udari u model zaklanja nebo. Pogodak sasvim blizu temena se ne broji, jer sloj položen na površinu (daske preko zida vagona) inače pravi mrlje.
- Deo koji igra okreće (`--moving`, elisa) senči se samo sobom, jer bi mu senka trupa kružila s njim.
- Model koji dolazi sa svojim bojama temena ostaje kakav je.
- Numba keš se ne koristi, jer ne podnosi skript učitan kao modul.

### Slika modela napravljenog u Blenderu

Model koji pravimo skriptom u Blenderu, kao [Proleterku](../scripts/build-proleterka.py), dobija upečenu sliku boje (senke u uglovima, izlizane ivice, zakivke i natpise) i reljef, da oštre ivice i ravni limovi ne izgledaju presavršeno.

- **Skrivene strane se brišu pre UV-a**: strana iz čije nijedne tačke zrak ne izlazi iz modela leži u drugoj kutiji ili na njoj. Bez toga je pola slike otišlo na strane koje niko ne vidi.
- **Gustina slike po važnosti.** Spoljne ploče sa zakivcima i natpisom i svaki materijal razmotavaju se zasebno i smanjuju po važnosti, pa se sve pakuje zajedno; spoljne ploče dobijaju najviše piksela po metru.
- **Boja iz OSL programa** u Cycles-u, pečena kao `EMIT`: ulazi su boja materijala, `Ambient Occlusion` (sa privremenim tlom, da i donja strana bude u senci) i `Bevel` normala za ivice. Zakivci su redovi upisani u program kao koordinate ploča, a natpisi slike koje `blf.bind_imbuf` crta bez ekrana.
- **Reljef** je druga pečena slika (`NORMAL`, tangentni prostor): `Bevel` normala zaobljava ivice, a visina iz istog programa daje talase limova, ulubljenja i ispupčene zakivke, bez novih trouglova.
- **Zakivci traže oko pet piksela po glavi**: na 1024 px (oko 100 px po metru) red zakivaka je brljav, pa je slika boje 2048 px. Duž svake ivice ide jedan jasan, taman red sa svojim razmakom, a na spoju dve ploče red crta samo jedna od njih; dva bliska reda izgledaju brljavo. Prljavština i rđa po limovima izgledale su preterano (vlasnik), pa ih nema.
- **Daske preuzetog modela u sliku** ([skript](../scripts/bake-narrow-boxcar.py)): strane čija je sredina na zidovima peku se (`selected to active`, kavez 8 cm) na nekoliko ravnih strana, a ostalo ostaje. Boja uvezenog glTF materijala nije u `Base Color`, nego u čvoru koji je množi bojom temena, pa se peče izlaz tog čvora; delovi koji se peku dobijaju kopije materijala, inače zadržani delovi izvezu prepravljen, crn materijal. Lica dasaka su ravna, pa normal map iz geometrije nema reljefa: reljef se računa iz pečene senke procepa (`ShaderNodeAmbientOcclusion` sa `only_local`, da novi zidovi ne zaklanjaju).

### Oznake vojske

- **Jedno crtanje.** Krst, broj kupole i zvezda idu u GLB kao nalepnice ([skript](../scripts/glb-decals.py)); sve oznake jednog vozila su na jednoj slici, sa jednim materijalom (`MASK`).
- **Položaj na oklopu.** Nalepnica leži gde zrak iz zadate tačke prvi put udari u model, okrenuta po ravni koja se uklapa u oklop pod celom njom, i iseckana na mrežu čija se temena spuštaju na oklop; ravna pločica na livenoj kupoli T-34 ili na kupoli od više ploha delom bi ulazila u oklop, a delom visila.
- **Izbor mesta.** Nalepnica ne sme preći ivicu ploče, jer tetiva preko ivice ulazi u oklop. Mesto se bira merenjem: niz zraka po dužini i visini strane pokazuje gde je ploča ravna i bez blatobrana i kutija.
- **Tuđa oznaka u slici** (francuske kokarde zaplenjenog Panharda) nalazi se po svom obeležju (plava sredina) i boji bojama okoline; nova oznaka ide na njeno mesto u 3D, nađeno preko UV koordinata te tačke slike.

## Drveće

Preuzeto drveće se u Blenderu sklapa iz izvornog fajla i izvozi kao GLB sa WebP slikama.

- Prozirnost lišća je oštar izrez (`alphaMode: MASK`).
- Senčenje lista je usmereno naviše, da krošnja bude osvetljena i pod samim nebom.
- Svaki list ima zasebnu zadnju stranu, jer three.js dvostranoj površini otpozadi okreće senčenje naniže.
- Lišće nacrtano na crnoj podlozi bez alfe dobija masku iz boje, kao [vrba](../assets/models/nature/trees/willow-15/README.md).
- Stablo zadržava normale spolja, duplikati iz drugih kolekcija se brišu, a visinu daje `size` sa `fitVisible`.

## Rigovani likovi

Rigovan lik ima kostur i pokrete iz Mixamo-a. Partizanke i partizani iz Mixamo-a svode se na izgled iz 1942. i dobijaju pokrete koje Mixamo nema.

- Oblik lika menja se samo na vlasnikov nalog (vlasnik).
- Izmene modela i tekstura partizanki idu kroz [prepare-partisan-women.py](../scripts/prepare-partisan-women.py), da se mogu ponoviti: `TRIM` u njoj su izmene geometrije, a `MODELS` izmene teksture. Ostale skripte navedene su uz svoje postupke.
- Igra ništa ne prebojava u radu.

### Priprema za Mixamo

1. Lik mora biti jedan mesh bez kostura, visok 1,7 m, licem napred (Blender `-Y`), sa stopalima u ishodištu. Likovi izvučeni iz igara često su visoki par centimetara, okrenuti bočno, rasparčani ili već imaju kostur, pa ih Mixamo odbija.
2. U Blenderu ukloniti kostur i prazne objekte, primeniti transformacije, spojiti delove, okrenuti lik i svesti ga na 1,7 m. Zajedničke animacije pomeraju kukove u centimetrima lika te visine, pa lik druge visine tone u tlo ili lebdi.
3. Izvesti FBX sa ugrađenim teksturama (`path_mode='COPY'`, `embed_textures=True`) i pre slanja proveriti snimkom spreda i sa strane.

Posle rigovanja:

- **Dorada u Blenderu.** FBX preuzet sa Mixamo-a uvozi se sa `ignore_leaf_bones`, bez animacije, a izvozi bez krajnjih kostiju; kosti tada miruju u T-pozi umesto u A-pozi, a animacije igre rade isto. Blenderov sopstveni izvoz se nikad ne uvozi sa `ignore_leaf_bones=True`, ni u jednokratnoj skripti: on nema dodatne krajnje kosti Mixamo-a, pa bi nestale prave krajnje kosti (glava, vrhovi prstiju, nožni prsti) i lik se ne bi učitao. Posle svakog sečenja uporediti broj kostiju u three.js.
- **Smanjivanje rigovanog lika** u Blenderu: kosti i koža se smanjuju zajedno, a kostima se oba kraja postavljaju iz zapamćenih položaja, jer je glava povezane kosti rep roditelja.
- **Bled ili nevidljiv lik posle izvoza.** Blenderov izvoz upisuje boju materijala i kao `SpecularColor`, pa three.js lik crta izbledelim; Mixamo ponekad dodatnu teksturu veže kao providnost (`TransparencyFactor`), pa je lik nevidljiv. Oba ispravlja [fbx-patch.py](../scripts/fbx-patch.py), sa odsjajem i sjajem iz originala. Mixamo sjaj upisuje u stari `Specular`, koji Blenderov izvoz gubi; `specular` u `TRIM` je ta vrednost (0 kad je crn).
- **Pogrešan kroj odeće** (bretele, goli struk) ne popravlja se ni bojenjem kože ni dodatim slojem odeće, jer oba izgledaju loše; potreban je drugi model.
- **Muški lik** ide istim putem kao partizanke ([partisanFigure.js](../core3d/actor/derived/ww2/partisanFigure.js), `--only` u skripti). Posle rigovanja izmeriti tačke koje pomera kost glave, jer Mixamo za nju veže i vrh ranca (vidi opremu na leđima ispod), a kosu nacrtanu na crnoj podlozi iseći.

### Geometrija (`TRIM`)

- **Portretni profil glave.** Za imenovanog lika traži pravi profil, ne samo frontalnu fotografiju. Poredi koren, hrbat, vrh i donju stranu nosa zajedno sa položajem usana i brade; pojačavanje samo vrha ne menja skraćen hrbat, a nasleđena isturena brada može izmeniti ceo profil. Uporedi oba profila u istoj neutralnoj pozi, sa kamerom upravnom na smer lica; provera samo iz poluprofila to ne otkriva. Primer: [Pekova dorada](../assets/models/character/soldier/peko-dapcevic/README.md).
  Promene radi malim koracima i obavezno proveri i prednji poluprofil: prepoznatljivu crtu ne prenaglašavaj radi sličnosti. Vlasnik je odbio prevelik nos na Peku kao karikaturu; cilj su prirodne proporcije, ne uvećavanje najupadljivije crte sa fotografije.
- **Lokalna dorada bez promene topologije.** Ako ostaju isti broj i redosled tačaka, sačuvaj izvorne FBX skin klastere i normale nedirnutih delova. `written` iz [fbx-decimate](../scripts/fbx-decimate.py) ponovo normalizuje sve težine, što je potrebno posle smanjivanja mreže, ali pri doradi samo glave nepotrebno menja i nedirnute vrednosti. Uporedi tačke tela i kape, UV, težine i normale sa polaznim fajlom pre predaje.
- **Skraćivanje mantila u bluzu.** Izbor donje odeće proveri i po kostima i po položaju: isti materijal može da sadrži telo, rukave i šake. Ne pomeraj rukav u visinu struka. Novi rub bluze veži za kukove umesto za stare uticaje nogu; pogrešni uticaji ruku mogu postojati i na samom mantilu. Proveri hod i salutiranje, jer mirna poza ne otkriva razvlačenje.
- **Težine leve i desne noge.** Kad se u hodu izvlači dug trougao iz nogavice ili čizme, izmeri uticaje njegovih tačaka i pripadnost strani tela. Uticaj suprotne noge ispravi na odgovarajuću kost iste strane, uz očuvanje prelaza u preponama i normalizovane težine; samo zaglađivanje ili dodatni poligoni ne popravljaju takvo vezivanje.

- **Kosa na crnoj podlozi.** Pramenovi kao kartice nacrtane na crnoj podlozi (slika `hairalpha`) posle Mixamo-a nemaju providnost i štrče crni; pod kapom se isecaju kao `pieces` (Pop Vlado).
- **Sečenje komada (`pieces`).** Komadi su zasebni delovi mesha, poređani od najvećeg, po rednom broju u **Mixamo preuzimanju**. Isecaju se savremena oprema, trake i pramenovi koji ispod kape vise preko lica. Komad se nalazi bojenjem kandidata u Blenderu (snimak spreda i sa strane). Kad preuzimanje nije pri ruci, seče se model iz projekta, a broj komada se prevodi u broj iz preuzimanja: preskaču se već isečeni brojevi, jer Blender čuva redosled komada.
- **Deblje ruke, šira ramena** (`thicken`, `broaden`): tačke se razmiču od linije kostiju (ruku, odnosno kičme, samo vodoravno), srazmerno težini tih kostiju. Pri šaci, struku i vratu razmicanje nestaje, pa nema stepenika, a puška u rukama i kapa ostaju gde su.
- **Narukvica** (`bind`): traka preko zgloba vezuje se za kosti kao koža ispod nje, inače se pri savijanju odvaja od šake i zglob izgleda isečen.
- **Široke pantalone** (`widen`): uske farmerke postaju široke vunene pantalone tako što se tačke nogu razmaknu od linije butne i potkolene kosti, sve više prema dnu, a pri cokulama razmicanje nestaje; nogavice se zatim proveravaju u hodu i čučnju. Kad preuzimanje nije pri ruci, već raširen model se menja odnosom `(1 + novo) / (1 + staro)` duž iste linije kosti, jer razmicanje od linije ne menja najbližu tačku na njoj.
- **Čakšire i čarape** (`hem`, `taper`): `hem` pravi čakšire široke do ruba, a `taper` sužava čarape ispod ruba, i još više do članka. Rub ide malo iznad prstena tačaka potkolenice, jer se boja deli po visini, a oblik po tačkama: inače bi lica između ruba i prstena ispod bila bela, a čarapa bi se širila ka čakširama umesto da one padaju preko nje.
- **Čarape ispod čakšira** (`round_stockings`). Potkolenica originala je od nekoliko dugih trouglova, pa ima uglove; zamenjuje je glatka cev široka kao čakšire, koje se pri rubu skupljaju (`gather`) i uvlače u čarapu, čiji je vrh podvrnut preko njih (`cuff`, `fold`), kao na uzoru. Čarapa se dalje spušta skoro pravo, od `narrow` širine noge na vrhu do `fill` širine otvora cokule, da prelaz u cokulu ne bude nagao, i samo malo ulazi u nju (`depth`, uža za `tuck`). Težine su sa najbliže tačke stare noge, a deo u cokuli pomera samo potkolenica, kao i vrh cokule, jer inače u pozi probija zid cokule, a lik se crta sa obe strane, pa se svaki prodor vidi. Čarapa ispod čakšira i nagao stepenik izgledaju kao bermude. Cev se ne boji sa starih trouglova (fleke), nego se razvija na prazan deo teksture (`stockings` u `TRIM`), koji `pick` pantalona uključuje, a `flat` čarapa čini ravnom vunom.
- **Cokule** (`boots`). Cipele se zamenjuju Savinim cokulama (`sava_boots`), jer prepravljene cipele ne liče na cokule: Savina crna koža i đon, okrenuti duž stopala lika i dugački koliko njegova cipela, sa težinama kostiju preslikanim po imenu, a boja svakog ugla uzima se sa najbliže tačke stare cipele na teksturi. Sara se izvlači do `top` i na vrhu obavija nogu sa svih strana (`room`). Svi uglovi otvora idu na `top` i pomera ih samo potkolenica, jer je vrh Savine cokule neravan, a ugao koji delom pomera i stopalo iskrivi ivicu čim se zglob savije. `line_boots` zatim zatvara otvor rubom do čarape i oblaže ga iznutra, jer cokula ima samo spoljnu stranu, pa se kroz razmak oko čarape vidi kroz nju. `drop` spušta deo koji pomera stopalo ka peti za onoliko koliko stav podiže petu, pa u stavu đon leži ravno. U Blenderu lik gleda ka −y: peta je na +y. Đon u pozi se meri privremenim unit testom (`skin.getVertexPosition` posle `AnimationMixer.update`), jer ga rest poza ne pokazuje.
- **Oprema na leđima** (ranac, urolano šatorsko krilo), koju Mixamo veže i za ramena i ruke, rasteže se u šiljak kad lik digne pušku. [stiffen-back-gear.py](../scripts/stiffen-back-gear.py) joj skida težine kostiju ruku pravo u FBX fajlu; Blenderov ponovni izvoz se za to ne koristi, jer nekim modelima menja senčenje i boju. Mixamo ranac veže i za vrat i glavu (Pop Vlado), pa bi se uvijao s glavom, a kapa koja se meri po tačkama glave ispala je dvostruko veća; skript skida i te težine. Osa „iza” se proverava po broju i veličini nađenih komada, jer je geometrija modela okrenuta drugačije nego u Blenderu: Blenderov izvoz u mesh-u zadržava svoje ose (Z gore, leđa ka +Y: `--back +y --up z`), a ranac priljubljen uz leđa traži manji razmak (`--behind`).
- **Kapa Pešadijskog strelca** je bila uspravan valjak sa obodom koji štrči kao prsten. [reshape-german-cap.py](../scripts/reshape-german-cap.py) joj, kao i `stiffen-back-gear.py`, pomera samo tačke pravo u FBX fajlu, u oblik brdske kape: obod uz kapu, teme uže i niže ka potiljku, kraći štitnik. Glava ispod se spušta zajedno sa kapom, a obod ostaje malo van nje, pa kosa ne probija; to se proverava zracima sa svih strana, ne slikom, jer slika crtana redom trouglova pokazuje lažne prodore.
- **Materijali odeće.** Mixamo svakom komadu odeće daje poseban materijal, i kad više komada prikazuje istu sliku, a svaki materijal je posebno crtanje. `fbx-patch.py --merge` daje komadima iste slike jedan materijal pravo u FBX fajlu, a `optimizeGeometry` ih zatim crta odjednom; tako SS strelac ima 13 crtanja tela umesto 20. Spaja se samo ono što nijedna varijacija, oznaka (`on`), skinut deo (`takenOff`) ni test ne razdvaja po imenu materijala, i to u materijal na koji se oznake pozivaju. Posle spajanja se za svaku varijaciju uporedi slika svakog trougla i položaj svake oznake sa originalom.
- **Smer lika pre oznaka.** Pre stavljanja oznaka proveriti gde je lik okrenut, po licu na teksturi pogođenom zrakom spreda, a ne po kostima: model Pešadijskog strelca gleda ka +y (gore mu je +x), pa su mu orao i trake prvo stavljeni na leđa.
- **Rupe u odeći.** Svaki lik (model sa kostima) crta se i iznutra već pri učitavanju (`prepareMesh` u [učitavaču](../core3d/loaders.js)), pa se kroz rupe u odeći, cokulama i torbicama ne vidi kroz telo.
- **Tesan izgled.** Nisko-poligonalan lik izgleda tesano, jer mesh deli tačke na šavovima teksture i svaka kopija ima svoju normalu. [smooth-normals.py](../scripts/smooth-normals.py) (`smooth` u `TRIM`) daje svakoj tački normalu svih lica oko nje koja se lome manje od zadatog ugla, bez novih trouglova; oštre ostaju samo prave ivice (đonovi, opasač, šake).
- **Mat sjaj.** Sjaj je za sve partizanke `DULL` (mat), jer su vuna i lan; postavlja ga `fbx-patch.py`.
- **Duža odeća.** Produžavanje odeće novom geometrijom ne radi dobro: nov deo dobija boju po kostima koje ga pomeraju i tamnu ivicu teksture. Odeća se „produžava” bojom, kao pojas iznad opasača obojen bojom sakoa (`above`).

### Tekstura (`MODELS`)

- **Komad odeće** (`garments`) je skup delova tela, a deo tela svakog lica određuje kost koja ga najviše pomera. Deo odeće izdvaja se bojom (`pick`) ili mestom na teksturi (`placed`), kad ga boja ne razdvaja (opasač, kopča).
- **Ravna tkanina.** Šare, šavovi i izbledela mesta uklanjaju se sa `smooth`, a svetlina se drži u granicama `flat`; nabori ostaju. Tako farmerke postaju vunene pantalone, uz `grain`.
- **Tkanje i zakrpe.** `grain` daje tkanje Kočine vunene uniforme (grubo sukno); `mended` boji i rupe na odeći preko kože, ali ne i odeću pre nje.
- **Dodaci odeći.** `longer` spušta bluzu preko pojasa pantalona, po visini figure; `above` ostavlja odeću samo iznad vrha drugog dela; `mud` dodaje blato, najgušće pri dnu; `belt` crta kaiš oko struka; `straps` crta tregere spreda i pozadi, po bočnom razmaku od sredine kukova (dump čuva x, y i z svakog temena).
- **Koža se ne slika preko odeće** (bretele, goli struk, izrez), jer oblik tela ostaje vidljiv; tada je potreban drugi model.
- **Ista slika na drugom materijalu.** Lice drugog materijala koje prikazuje istu sliku (grudi na slici lica, majica između revera) boji se kroz `with`, a materijal u `looks` dobija isti JPG; inače ostaje originalna boja. `below` odvaja deo odeće ispod ruba čakšira (čarape).
- **Codexov crtež.** Džepove, dugmad i lice crta Codex preko teksture koju pravi skripta, u zasebne WebP fajlove (`-art.webp`), koje skripta ne prepisuje.
- **Ništa nesimetrično.** Leva i desna strana tela dele iste piksele, pa se crtež na jednoj strani (kaiš torbice preko jednog ramena) javlja na obe, kao slovo V. Takav rekvizit mora da bude 3D model.
- **Deo u staroj boji** traži se u Blenderu, sa novom teksturom na modelu (snimak spreda, otpozadi i sa strane). Obično je to lice preko šava teksture (`polygons` crta obe strane), deo koji pomeraju kosti šaka (ruke u osnovnom stavu vise uz telo) ili poseban materijal (cipele, `on`).
- **Tkanina koja blista** ili deluje presvetlo prvo se proverava na materijalu modela: FBX-ovi ostalih vojnika nemaju odsjaj (`SpecularColor` 0), a nisko-poligonalni nemački strelac ga je imao (0,35), pa mu je `specular` u `TRIM` 0.
- **Uklonjena varijacija.** Brišu se i njen JPG i stavka u `looks`, a `preview.png` i README se obnavljaju.

### U igri

- **Kosa kroz kapu** uvlači se pod kapu sa `tuckHair`, u položaju kape (`PartisanWomen.js`).
- **Tuđa oprema** se iseca iz modela drugog lika i kači na kost: Kočina futrola (`PistolHolster.js`) kao najveći komad njegovog materijala sa njenog dela teksture, na kukove; ranac SS mitraljesca (`CapturedPack.js`) po materijalima ranca, na gornji deo leđa, srazmerno širini ramena i priljubljen uz leđa kao kod njega.
- **Lik koji tone.** Zajednički Mixamo klip nosi visinu kukova lika na kom je snimljen, pa lik dužih nogu u njemu tone (SS mitraljezac u `Standing Idle` 8 cm). Dubina se meri privremenim unit testom (najniža tačka kože posle nekoliko `update`), a model dobija podizanje, kao `bareHandsRaise` za gole ruke.
- **Uniforma u drugoj boji** ([prepare-german-feldgrau.py](../scripts/prepare-german-feldgrau.py)) prvo traži delove koji imaju svoj materijal ili geometriju: rukavice su deo materijala koji pomeraju kosti šaka, a partijska traka je zaseban prsten na rukavu, pa se uklanja (`null` u mapama izgleda), a ne boji.
- **Uzak zglob.** Kad animacija okreće šaku oko podlaktice (puška: oko 150°), go zglob se sužava u tačku; `forearmTwist` daje deo okreta podlaktici.
- **Pomeraji iz kataloga.** Pomeraj kape ili oružja koji vlasnik kopira iz kataloga dodaje se na već upisan `shift`, ne zamenjuje ga. Uglovi su u stepenima i u kodu se pišu kao `n * degree`.

### Novi Mixamo pokret

Zajednički pokreti su u [folderu animacija](../assets/models/character/soldier/animations/) kao GLB samog klipa, sedam puta manji od FBX-a. Pokret preuzet sa Mixamo-a kao FBX stavlja se u taj folder, prevodi sa `node --import ./tests/unit/setup/register.js scripts/fbx-motions-glb.js assets/models/character/soldier/animations "<ime>"` ([skripta](../scripts/fbx-motions-glb.js) kukove svodi na lik zajedničkih pokreta, `motionHips`, i staje ako se ijedan broj razlikuje od FBX-a; pokret preuzet na drugom liku, u metrima ili nižem, bez toga tone i kleca), a FBX se briše. Zatim `npx gltf-transform resample` izbacuje ključeve koje susedni već daju (alat ih spaja do desetohiljaditog dela vrednosti), čime su pokreti pali sa 4,9 na 3,1 MB; [poređenje](../scripts/clip-compare.mjs) sa starim fajlom proverava da je svaka kost u svakom starom ključu okrenuta najviše petinu stepena drugačije.

### Pokreti koje Mixamo nema

- **Od postojećeg klipa.** Nov pokret se pravi od postojećeg klipa, kao [stojeći rafal](../core3d/actor/characters/burstClip.js) od `Machine Gun Idle`: poza iz prvog kadra, a pokret kao mali okreti kostiju, sa ključnim kadrovima u ritmu pokreta.
- **Mirna poza** se pravi od prvog kadra klipa koji je već u njoj ([stillClip.js](../core3d/actor/characters/stillClip.js)): mitraljezac čuči i nišani kao u prvom kadru `Crouch Rapid Fire`, pre prvog trzaja.
- **Okreti se mere, ne pogađaju.** Ose kostiju Mixamo kostura nisu ose sveta (okret `Spine` oko svoje X ose pomera vrat ukoso, oko Y ga uvrće). Na stvarnom modelu izmeri pomeraj šake ili vrata za mali okret oko svake ose, pa reši najmanje okrete koji daju željeni pomeraj.
- **Uzor mere.** Meru i raspored daje Mixamo klip sličnog pokreta, izmeren isto (`Crouch Rapid Fire`: cev oko 11 mm napred-nazad, leđa trećinu toga, glava klimne oko 1°, kukovi skoro miruju).
- **Trzaj prati fiziku:** potisak gura cev nazad duž nje, strelac je gura napred malo preko mirne poze, a sila slabi od oružja ka telu; leđa se savijaju, a celo telo ne klizi.
- **Stav je deo rešenja.** Okreti se rešavaju na stavu od kog se klip pravi, jer isti okreti ruku u drugom stavu pomeraju šake na drugu stranu. Rafal rešen na stavu jednog lika (Mirin `Woman Idle`) donosi samo njen primerak oružja (`heldGuns`), pa ga drugi likovi i ona sa drugim oružjem ne dobijaju.
- **Šaranje automata.** Leđa okreću automat u stranu oko svoje Y ose, svakim trzajem na drugu stranu i nejednako. Najveći otklon je na prvom metku, a kasniji nisu veći, jer rafal koji se pred kraj razmahuje izgleda preterano.
- **Trzaj po metku.** Trzaji prate brzinu paljbe: kod MP40 svaki metak je trzaj (60/525 s). MP40 nema `assumedBurst`, pa jedno povlačenje okidača traje koliko klip, šest metaka.
- **Bez skoka u jednom kadru.** Trzaj ne sme od mirne poze do vrha za jedan kadar (0,033 s pri 30 fps), jer telo tada skače bez međupoložaja i rafal seče. Kad su trzaji ređi od paljbe (Jelin MG 42: svaki 0,2 s), uspon se produži srazmerno (`rise`), a povratak traje do sledećeg trzaja; prvi hitac i bljesak padaju na vrh (`firstKickOf`).
- **Petlja.** Klip koji se vrti u petlji ne zadržava nišan pre hica (`heldInAim`), jer bi stao u svakom krugu; prvi hitac pada na vrh prvog trzaja, da bljesak prati trzaj. Napad automatskog oružja traje ceo rafal (`assumedBurst` u [statistikama](../core/gameplay/weaponStatistics.js)), a klip kraći od rafala vrti se u petlji.

### Provera

- Glava, kapa, cokule i zglobovi se gledaju izbliza sa četiri strane i u drugoj pozi, hodu ili čučnju (`npm run probe`, zum i okret), a zglob i u Blenderu, u pozi iz animacije igre. Blender crta bez zadnjih strana lica, pa rupe na njegovim snimcima ne znače rupe u igri, koja lik crta sa obe strane.
- Posle izmene modela obnoviti art katalog i README (trouglovi, veličina).

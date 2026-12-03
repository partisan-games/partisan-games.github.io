# Dorada rigovanih 3D likova

Tehnike kojima se Mixamo likovi (partizanke) svode na izgled iz 1942, i pokreti koje im Mixamo ne daje. Sve izmene modela i tekstura idu kroz [prepare-partisan-women.py](../scripts/prepare-partisan-women.py), da se mogu ponoviti; igra ništa ne prebojava u radu.

## Geometrija (`TRIM`)

- `pieces` su zasebni komadi mesha, poređani od najvećeg, po rednom broju u **Mixamo preuzimanju**. Isecaju se savremena oprema, trake i pramenovi kose koji ispod kape vise preko lica. Komad se nalazi bojenjem kandidata u Blenderu (snimak spreda i sa strane).
- Kad preuzimanje nije pri ruci, model iz projekta se seče sam, a broj komada se prevodi u broj iz preuzimanja: preskaču se već isečeni brojevi, jer Blender čuva redosled komada.
- Blenderov izvoz se nikad ne uvozi sa `ignore_leaf_bones=True`, ni u jednokratnoj skripti koja menja model iz projekta: krajnje kosti (glava, vrhovi prstiju, nožni prsti) tada nestaju, a lik se ne učitava. Posle svakog sečenja uporediti broj kostiju u three.js.
- `thicken` i `broaden`: ruke se podebljavaju, a grudi i ramena šire razmicanjem tačaka od linije kostiju (ruku, odnosno kičme, samo vodoravno), srazmerno težini tih kostiju; pri šaci, struku i vratu razmicanje nestaje, pa nema stepenika, a puška u rukama i kapa ostaju gde su.
- `bind`: traka preko zgloba (narukvica) vezuje se za kosti kao koža ispod nje, inače se pri savijanju odvaja od šake i zglob izgleda isečen.
- `widen`: uske farmerke postaju široke vunene pantalone tako što se tačke nogu razmaknu od linije butne i potkolene kosti, sve više prema dnu (.04 do .3), a pri cokulama razmicanje nestaje; nogavice se zatim proveravaju u hodu i čučnju.
- `hem` pravi čakšire široke do ruba, a `taper` sužava čarape ispod ruba, i još više do članka. Rub ide malo iznad prstena tačaka potkolenice: boja se deli po visini, a oblik po tačkama, pa bi lica između ruba i prstena ispod bila bela, a čarapa bi se širila ka čakširama umesto da one padaju preko nje.
- Kad preuzimanje nije pri ruci, već raširen model se menja odnosom `(1 + novo) / (1 + staro)` duž iste linije kosti, jer razmicanje od linije ne menja najbližu tačku na njoj.
- Čarape ispod čakšira (`round_stockings`): potkolenica originala je od nekoliko dugih trouglova, pa ima uglove; zamenjuje se glatkom cevi od 12 strana, široke kao čakšire, koje se pri rubu skupljaju (`gather`) i uvlače u čarapu, čiji je vrh podvrnut preko njih (`cuff`, `fold`), kao na uzoru; dalje se spušta skoro pravo, od `narrow` širine noge na vrhu do `fill` širine otvora cokule, da prelaz u cokulu ne bude nagao, i samo malo ulazi u nju (`depth`, uža za `tuck`). Težine su sa najbliže tačke stare noge, a deo u cokuli pomera samo potkolenica, kao i vrh cokule, jer inače u pozi probija zid cokule, a lik se crta sa obe strane, pa se svaki prodor vidi. Čarapa ispod čakšira i nagao stepenik izgledaju kao bermude. Cev se ne boji sa starih trouglova (fleke), nego se razvija na prazan deo teksture (`stockings` u `TRIM`), koji `pick` pantalona uključuje, a `flat` čarapa čini ravnom vunom.
- `boots`: cipele se zamenjuju Savinim cokulama (`sava_boots`), jer prepravljene cipele ne liče na cokule: Savina crna koža i đon, okrenuti duž njenog stopala i dugački koliko njena cipela, sa težinama kostiju preslikanim po imenu, a boja svakog ugla uzima se sa najbliže tačke stare cipele na teksturi. Sara se izvlači do `top` i na vrhu obavija njenu nogu sa svih strana (`room`). Svi uglovi otvora idu na `top` i pomera ih samo potkolenica, jer je vrh Savine cokule neravan, a ugao koji delom pomera i stopalo iskrivi ivicu čim se zglob savije. `line_boots` zatim zatvara otvor rubom do čarape i oblaže ga iznutra, jer cokula ima samo spoljnu stranu, pa se kroz razmak oko čarape vidi kroz nju. `drop` spušta deo koji pomera stopalo ka peti za onoliko koliko stav podiže petu, pa u stavu đon leži ravno. U Blenderu lik gleda ka −y: peta je na +y. Đon u pozi se meri privremenim unit testom (`skin.getVertexPosition` posle `AnimationMixer.update`), jer ga rest poza ne pokazuje.
- Oprema na leđima (ranac, urolano šatorsko krilo) koju Mixamo veže i za ramena i ruke rasteže se u šiljak kad lik digne pušku. [stiffen-back-gear.py](../scripts/stiffen-back-gear.py) joj skida težine kostiju ruku pravo u FBX fajlu. Blenderov ponovni izvoz menja nekim modelima senčenje i boju, pa se za samu izmenu težina ne koristi. Osa „iza” se proverava po broju i veličini nađenih komada, jer je geometrija modela okrenuta drugačije nego u Blenderu.
- Kapa Pešadijskog strelca je bila uspravan valjak sa obodom koji štrči kao prsten. [reshape-german-cap.py](../scripts/reshape-german-cap.py) joj, kao i `stiffen-back-gear.py`, pomera samo tačke pravo u FBX fajlu, u oblik brdske kape: obod uz kapu, teme uže i niže ka potiljku, kraći štitnik. Glava ispod se spušta zajedno sa kapom, a obod ostaje malo van nje, pa kosa ne probija; to se proverava zracima sa svih strana, ne slikom, jer slika crtana redom trouglova pokazuje lažne prodore.
- Pre stavljanja oznaka proveriti gde je lik okrenut, po licu na teksturi pogođenom zrakom spreda, a ne po kostima: model Pešadijskog strelca gleda ka +y (gore mu je +x), pa su mu orao i trake prvo stavljeni na leđa.
- Svaki lik (model sa kostima) crta se i iznutra već pri učitavanju (`prepareMesh` u `core3d/loaders.js`), pa se kroz rupe u odeći, cokulama i torbicama ne vidi kroz telo.
- Nisko-poligonalan lik izgleda tesano jer mesh deli tačke na šavovima teksture i svaka kopija ima svoju normalu. [smooth-normals.py](../scripts/smooth-normals.py) (`smooth` u `TRIM`) daje svakoj tački normalu svih lica oko nje koja se lome manje od zadatog ugla, bez novih trouglova; na 60° oštre ostaju samo prave ivice (đonovi, opasač, šake).
- Sjaj je za sve partizanke `DULL` (mat), jer su vuna i lan; postavlja ga `fbx-patch.py`.
- Produžavanje odeće novom geometrijom ne radi dobro: nov deo dobija boju po kostima koje ga pomeraju i tamnu ivicu teksture. Odeća se „produžava” bojom, kao pojas iznad opasača obojen bojom sakoa (`above`).

## Tekstura (`MODELS`)

- Komad odeće (`garments`) je skup delova tela, a deo tela svakog lica određuje kost koja ga najviše pomera. Deo odeće izdvaja se bojom (`pick`) ili mestom na teksturi (`placed`), kada ga boja ne razdvaja (opasač, kopča).
- Šare, šavovi i izbledela mesta se uklanjaju sa `smooth`, a svetlina se drži u granicama `flat`; nabori ostaju. Farmerke postaju vunene pantalone sa `smooth` 5, `flat` (.65, 1.3) i `grain` 2.
- `grain` daje tkanje Kočine vunene uniforme (grubo sukno); `mended` boji i rupe na odeći preko kože, ali ne i odeću pre nje.
- `longer` spušta bluzu preko pojasa pantalona, po visini figure; `above` ostavlja odeću samo iznad vrha drugog dela; `mud` dodaje blato, najgušće pri dnu; `belt` crta kaiš oko struka; `straps` crta tregere spreda i pozadi, po bočnom razmaku od sredine kukova (dump čuva x, y i z svakog temena).
- Boja kože se ne slika preko odeće (bretele, goli struk, izrez), jer oblik tela ostaje vidljiv: tada je potreban drugi model.
- Lice drugog materijala koje prikazuje istu sliku (grudi na slici lica, majica između revera) boji se kroz `with`, a materijal u `looks` dobija isti JPG; inače ostaje originalna boja. `below` odvaja deo odeće ispod ruba čakšira (čarape). Džepove, dugmad i lice crta Codex preko teksture koju pravi skripta, u zasebne WebP fajlove (`-art.webp`), koje skripta ne prepisuje.
- Na teksturi se ne crta ništa nesimetrično (kaiš torbice preko jednog ramena): leva i desna strana tela dele iste piksele, pa se crtež javlja na obe strane, kao slovo V. Takav rekvizit mora da bude 3D model.
- Deo odeće koji ostane u staroj boji traži se u Blenderu, sa novom teksturom na modelu (snimak spreda, otpozadi i sa strane): lice preko šava teksture (`polygons` crta obe strane), deo koji pomeraju kosti šaka (ruke u osnovnom stavu vise uz telo) ili poseban materijal (cipele, `on`).
- Tkanina koja blista ili deluje presvetlo prvo se proverava na materijalu modela: FBX-ovi ostalih vojnika nemaju odsjaj (`SpecularColor` 0), a nisko-poligonalni nemački strelac ga je imao (0,35), pa mu je `specular` u `TRIM` 0.
- Kad se varijacija ukloni, brišu se i njen JPG i stavka u `looks`, a `preview.png` i README se obnavljaju.

## U igri

- Kosa koja probija kapu uvlači se pod nju sa `tuckHair` u položaju kape (`PartisanWomen.js`).
- Oprema drugog lika se iseca iz njegovog modela i kači na kost: Kočina futrola (`PistolHolster.js`) kao najveći komad njegovog materijala sa njenog dela teksture, na kukove; ranac SS mitraljesca (`CapturedPack.js`) po materijalima ranca, na gornji deo leđa, srazmerno širini ramena i priljubljen uz leđa kao kod njega.
- Zajednički Mixamo klip nosi visinu kukova lika na kom je snimljen, pa lik dužih nogu u njemu tone (SS mitraljezac u `Standing Idle` 8 cm). Dubina se meri privremenim unit testom (najniža tačka kože posle nekoliko `update`), a model dobija podizanje, kao `bareHandsRaise` za gole ruke.
- Uniforma u drugoj boji ([prepare-german-feldgrau.py](../scripts/prepare-german-feldgrau.py)) prvo traži delove koji imaju svoj materijal ili geometriju: rukavice su deo materijala koji pomeraju kosti šaka, a partijska traka je zaseban prsten na rukavu, pa se uklanja (`null` u mapama izgleda), a ne boji.
- Kad animacija okreće šaku oko podlaktice (puška: oko 150°), go zglob se sužava u tačku. `forearmTwist: .5` daje podlaktici pola okreta.
- Vrednosti kape i oružja koje vlasnik kopira iz kataloga sabiraju se sa već upisanim `shift`. Uglovi su u stepenima i u kodu se pišu kao `n * degree`.

## Pokreti koje Mixamo nema

- Pravi se od postojećeg klipa, kao [stojeći rafal](../core3d/actor/characters/burstClip.js) od `Machine Gun Idle`: poza iz prvog kadra, a pokret kao mali okreti kostiju, sa ključnim kadrovima u ritmu pokreta.
- Mirna poza se pravi od prvog kadra klipa koji je već u njoj ([stillClip.js](../core3d/actor/characters/stillClip.js)): mitraljezac čuči i nišani kao u prvom kadru `Crouch Rapid Fire`, pre prvog trzaja.
- Ose kostiju Mixamo kostura nisu ose sveta (okret `Spine` oko svoje X ose pomera vrat ukoso, oko Y ga uvrće). Okreti se ne pogađaju: na stvarnom modelu izmeri pomeraj šake ili vrata za mali okret oko svake ose, pa reši najmanje okrete koji daju željeni pomeraj.
- Meru i raspored daje Mixamo klip sličnog pokreta, izmeren isto (`Crouch Rapid Fire`: cev oko 11 mm napred-nazad, leđa trećinu toga, glava klimne oko 1°, kukovi skoro miruju).
- Trzaj prati fiziku: potisak gura cev nazad duž nje, strelac je gura napred malo preko mirne poze, sila slabi od oružja ka telu; leđa se savijaju, a ne klizi celo telo.
- Okreti se rešavaju na stavu od kog se klip pravi: isti okreti ruku u drugom stavu pomeraju šake na drugu stranu. Rafal rešen na stavu jednog lika (Mirin `Woman Idle`) donosi samo njen primerak oružja (`heldGuns`), pa ga drugi likovi i ona sa drugim oružjem ne dobijaju.
- Automat šara dok puca: leđa ga okreću u stranu oko svoje Y ose, svakim trzajem na drugu stranu i nejednako; najveći otklon je na prvom metku, oko 2 cm na cevi, a kasniji nisu veći, jer rafal koji se pred kraj razmahuje izgleda preterano.
- Trzaji prate brzinu paljbe: kod MP40 svaki metak je trzaj (60/525 s). MP40 nema `assumedBurst`, pa jedno povlačenje okidača traje koliko klip, šest metaka.
- Trzaj ne sme od mirne poze do vrha za jedan kadar (0,033 s pri 30 fps): telo tada skače bez međupoložaja i rafal seče. Kad su trzaji ređi od paljbe (Jelin MG 42: svaki 0,2 s), uspon se produži srazmerno (`rise`, dva kadra), a povratak traje do sledećeg trzaja; prvi hitac i bljesak padaju na vrh (`firstKickOf`).
- Klip koji se vrti u petlji ne zadržava nišan pre hica (`heldInAim`), jer bi stao u svakom krugu; prvi hitac pada na vrh prvog trzaja, da bljesak prati trzaj. Napad automatskog oružja traje ceo rafal (`assumedBurst` u [statistikama](../core/gameplay/weaponStatistics.js)), a klip kraći od rafala vrti se u petlji.

## Provera

- Glava, kapa, cokule i zglobovi se gledaju izbliza sa četiri strane i u drugoj pozi, hodu ili čučnju (`npm run probe`, zum i okret), a zglob i u Blenderu, u pozi iz animacije igre. Blender crta bez zadnjih strana lica, pa rupe na njegovim snimcima ne znače rupe u igri, koja lik crta sa obe strane.
- Posle izmene modela obnoviti art katalog i README (trouglovi, veličina).

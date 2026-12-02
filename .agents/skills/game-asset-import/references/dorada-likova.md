# Dorada rigovanih 3D likova

Tehnike kojima se Mixamo likovi (partizanke) svode na izgled iz 1942. Sve izmene modela i tekstura idu kroz [prepare-partisan-women.py](../../../../scripts/prepare-partisan-women.py), da se mogu ponoviti; igra ništa ne prebojava u radu.

## Geometrija (`TRIM`)

- `pieces` su zasebni komadi mesha, poređani od najvećeg, po rednom broju u **Mixamo preuzimanju**. Isecaju se savremena oprema, trake i pramenovi kose koji ispod kape vise preko lica. Komad se nalazi bojenjem kandidata u Blenderu (snimak spreda i sa strane).
- Kad preuzimanje nije pri ruci, model iz projekta se seče sam, a broj komada se prevodi u broj iz preuzimanja: preskaču se već isečeni brojevi, jer Blender čuva redosled komada.
- Blenderov izvoz se nikad ne uvozi sa `ignore_leaf_bones=True`: krajnje kosti (glava, vrhovi prstiju, nožni prsti) tada nestaju, a lik se ne učitava. Posle svakog sečenja uporediti broj kostiju u three.js.
- `bind`: traka preko zgloba (narukvica) vezuje se za kosti kao koža ispod nje, inače se pri savijanju odvaja od šake i zglob izgleda isečen.
- `widen`: uske farmerke postaju široke vunene pantalone tako što se tačke nogu razmaknu od linije butne i potkolene kosti, sve više prema dnu (.04 do .3), a nestaje pri cokulama; nogavice se zatim proveravaju u hodu i čučnju.
- Oprema na leđima (ranac, urolano šatorsko krilo) koju Mixamo veže i za ramena i ruke rasteže se u šiljak kad lik digne pušku. [stiffen-back-gear.py](../../../../scripts/stiffen-back-gear.py) joj skida težine kostiju ruku pravo u FBX fajlu. Blenderov ponovni izvoz menja nekim modelima senčenje i boju, pa se za samu izmenu težina ne koristi. Osa „iza” se proverava po broju i veličini nađenih komada, jer je geometrija modela okrenuta drugačije nego u Blenderu.
- Model čija se unutrašnjost vidi kroz rupe (cokule, torbice) crta se i iznutra (`drawBothSides`).
- Sjaj je za sve partizanke `DULL` (mat), jer su vuna i lan; postavlja ga `fbx-patch.py`.
- Produžavanje odeće novom geometrijom ne radi dobro: nov deo dobija boju po kostima koje ga pomeraju i tamnu ivicu teksture. Odeća se „produžava” bojom, kao pojas iznad opasača obojen bojom sakoa (`above`).

## Tekstura (`MODELS`)

- Komad odeće (`garments`) je skup delova tela, a deo tela svakog lica određuje kost koja ga najviše pomera. Deo odeće izdvaja se bojom (`pick`) ili mestom na teksturi (`placed`), kada ga boja ne razdvaja (opasač, kopča).
- Šare, šavovi i izbledela mesta se uklanjaju sa `smooth`, a svetlina se drži u granicama `flat`; nabori ostaju. Farmerke postaju vunene pantalone sa `smooth` 5, `flat` (.65, 1.3) i `grain` 2.
- `grain` daje tkanje Kočine vunene uniforme (grubo sukno); `mended` boji i rupe na odeći preko kože, ali ne i odeću pre nje.
- `longer` spušta bluzu preko pojasa pantalona, po visini figure; `above` ostavlja odeću samo iznad vrha drugog dela; `mud` dodaje blato, najgušće pri dnu; `belt` crta kaiš oko struka; `straps` crta tregere spreda i pozadi, po bočnom razmaku od sredine kukova (dump čuva x, y i z svakog temena).
- Boja kože se ne slika preko odeće (bretele, goli struk, izrez), jer oblik tela ostaje vidljiv: tada je potreban drugi model.
- Na teksturi se ne crta ništa nesimetrično (kaiš torbice preko jednog ramena): leva i desna strana tela dele iste piksele, pa se crtež javlja na obe strane, kao slovo V. Takav rekvizit mora da bude 3D model.
- Deo odeće koji ostane u staroj boji traži se u Blenderu, sa novom teksturom na modelu (snimak spreda, otpozadi i sa strane): lice preko šava teksture (`polygons` crta obe strane), deo koji pomeraju kosti šaka (ruke u osnovnom stavu vise uz telo) ili poseban materijal (cipele, `on`).
- Kad se varijacija ukloni, brišu se i njen JPG i stavka u `looks`, a `preview.png` i README se obnavljaju.

## U igri

- Kosa koja probija kapu uvlači se pod nju sa `tuckHair` u položaju kape (`PartisanWomen.js`).
- Kad animacija okreće šaku oko podlaktice (puška: oko 150°), go zglob se sužava u tačku. `forearmTwist: .5` daje podlaktici pola okreta.
- Vrednosti kape i oružja koje vlasnik kopira iz kataloga sabiraju se sa već upisanim `shift`. Uglovi su u stepenima i u kodu se pišu kao `n * degree`.
- Boja GLB modela (npr. bomba s drškom) menja se u `baseColorFactor` u njegovom JSON delu, kao linearna vrednost, uz `metallicFactor` i `roughnessFactor`; boja FBX modela menja se po materijalu (`fbx-patch.py --set ime:DiffuseColor=...`, sRGB). Oružje ostaje low poly, a realnije izgleda u pravim bojama: drvo tamni orah, metal bruniran čelik, bez plastičnog sjaja. Delovi se prepoznaju po materijalu, tako što se u Blenderu svaki materijal oboji drugom bojom.

## Provera

- Glava, kapa i zglobovi se gledaju izbliza sa četiri strane (`npm run probe`, zum i okret), a zglob i u Blenderu, u pozi iz animacije igre.
- Posle izmene modela obnoviti art katalog i README (trouglovi, veličina).

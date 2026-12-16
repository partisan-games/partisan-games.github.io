---
name: game-asset-import
description: "Uvozi u Partisan Games preuzet ili nacrtan 2D i 3D asset, kao avion, vozilo ili lik: smeštaj, priprema, merenje, stvarni podaci i vrednosti igre, priča u katalogu i provere. Koristi kad vlasnik doda model u Downloads ili Codex preda nov art. Ne koristi za precrtavanje tekstura, za to su game-actor-art-2d i game-actor-art-3d."
---

# Uvoz asseta u projekat

Ovo je redosled koraka; pravila su u odeljcima na koje koraci vode, i ona važe. Tehnike i ispravke grešaka 3D modela su u [obradi 3D modela](../../../docs/OBRADA-3D.md), gde se upisuje i svaka nova, a tehnika za 2D ovde; obe u istom prolazu u kom su urađene, jer se iste greške vraćaju sa svakim novim modelom.

## 1. Izbor i smeštaj

Za nemačke likove i posade pre prihvatanja istorijskog izgleda obavezno pročitaj [bazu nemačkih uniformi u Jugoslaviji](../../../docs/ART.md#mapa-uniformi). Proveri datum, organizaciju/rod, jedinicu ako je poznata, ulogu i odgovarajući vizuelni izvor; naziv preuzetog modela nije dokaz uniforme. Potrebno precrtavanje radi odgovarajućom art veštinom. Opis uniforme u katalogu sledi [ugovor kataloga](../../../docs/KATALOG.md#uniforma-i-pripadnost): ono što se na liku vidi, jedinica samo uz vidljive oznake, a jedinice sličnog kroja u `candidates`.

Prikaz uporedi sa odgovarajućom uniformom i činom, bez korišćenja visokog oficira kao uzora za običnog vojnika. Ako uvoz dopunjuje mapu, sliku poveži sa postojećim unosom uniforme prema [pravilima mape](../../../docs/ART.md#pravila-mape); ne pravi novu grupu po poreklu, jedinici ili činu. Svaka slika čuva svoje poreklo i pouzdanost; istorijska obrazloženja ostaju u [istraživanju](../../../docs/references/ww2-yu/nemacke-uniforme/istrazivanje.md).

1. Svaki model je zasebna stavka kataloga i svoj unos u bazenu, i drugi model istog tipa; varijacije su samo izgledi jednog modela ([pravilo](../../../docs/KATALOG.md)).
   - **Istoričnost.** Vozilo, oružje ili uniforma mora da je prošlo jugoslovensko ratište u Drugom svetskom ratu, kod bilo koje vojske, jer samo takvo može u nivoe; tenkove proveri u [tanks.json](../../../data/theatre/tanks.json), oklopna vozila u [armoredVehicles.json](../../../data/theatre/armoredVehicles.json), uz njihove napomene `notes` o onome čega nije bilo i neutvrđenom, a avione u [spisku aviona](../../../pages/avioni.html#avioni). Model iz Drugog svetskog rata koji nije bio ovde, a mogao je biti ili je bio blizu ([pravilo bazena](../../../docs/KATALOG.md)), i tog tipa još nemamo, kopira se u projekat kakav je stigao, bez obrade, i ide u bazen i katalog kao `outOfWar` ([outOfWar.js](../../../catalog/outOfWar.js)), a README navodi izvor i da je van ratišta (vlasnik); takav model tipa koji već imamo ne uvozi se, kao ni model sa udaljenog ratišta ili van tog rata. Sporan slučaj, kao Tigar I bez potvrde, uvozi se uz upozorenje.
   - **Duplikat.** Izvornu stranicu iz metapodataka (`asset.extras.source`) potraži u svim README-ovima pod `assets/models`: model sa istom stranicom već imamo, pa se ne uvozi, ma pod kojim imenom fajla stigao.
   - **Arhiva.** Iz nje se uzimaju samo model i slike: priloženi `.exe` se ne pokreće, a slika pregleda nazvana kao model ne ide u projekat.
   - **Downloads.** Uvoz ide odmah i ceo: model se premešta u projekat, a uvezen paket odmah ide u Kantu. Odbijen paket se imenuje u odgovoru sa razlogom i ide u Kantu čim ga vlasnik odbije, potvrdom odbijanja ili sa „ne” na predlog uvoza; do tada ostaje u Downloads-u. Uvoz i sabijanje paketa koji ima smisla ne traže pitanje; vlasnika se pita samo za potvrdu odbijanja, jedan paket po pitanju.
2. Više preuzetih modela istog tipa uvozi se svaki kao zasebna stavka, a vlasnik bira i briše slabije (vlasnik); README svakog navodi trouglove, slike i odvojene delove, da se uporede. Pregled iscrtaj u Blenderu. Različiti oblici iste vrste, kao vrbe ili vagoni, nisu verzije: uvezi sve, da ih igra koristi naizmenično.
3. 3D model sačuvaj u folder nazvan po modelu: avioni idu u [aircraft](../../../assets/models/aircraft) i [bazen aviona](../../../data/ww2Aircraft.json), top bez posade u `weapon/cannon` i [bazen topova](../../../core3d/actor/derived/ww2Guns.js), ostalo u odgovarajuću vrstu pod `assets/models`. U folder idu `model.glb` i kratak `README.md`. README navodi trouglove i veličinu, autora i izvornu stranicu iz metapodataka modela, i da li je model u igri, katalogu ili rezervi. Izvore i međukorake pripreme ne čuvaj ([pravilo](../../../docs/ART.md#samo-ono-sto-se-ucitava)).
4. Svaki uvezen 3D model, osim onog [van ratišta](#1-izbor-i-smeštaj), prolazi [obavezne optimizacije](../../../docs/OBRADA-3D.md#obavezne-optimizacije), koje ne menjaju oblik ni izgled, i [ispravke čestih grešaka](../../../docs/OBRADA-3D.md#česte-greške-preuzetih-modela) koje se na njemu nađu.
   - **Svih osam koraka, redom.** Pre svakog modela otvori spisak optimizacija i prođi ga od prvog do poslednjeg; nijedan korak se ne preskače zato što su slike, materijali i Draco već smanjili fajl. Najlakše se preskaču smanjenje trouglova (korak 6: skrivene strane, pa binarna pretraga), obavezno za svaki model osim modela od nekoliko stotina trouglova, i poređenje sa originalom posle Draca (korak 8). Model ne ide u katalog dok njegov README ne zapiše trouglove pre i posle i granicu na kojoj se izgled menja.
   - **Pokretni delovi**: tenk dobija kupolu, cev i gusenice kao traku, vozilo točkove koji se vrte i skreću, avion elise, po veštini [game-ready-model](../game-ready-model/SKILL.md).
   - **Sabijanje** po veštini [model-optimize](../model-optimize/SKILL.md), a boja modela bez slika po veštini [model-paint](../model-paint/SKILL.md).

   Pre uvoza trouglove uporedi sa istom vrstom u upotrebi, a znatno teži model se ne uvozi ili se zamenjuje lakšim. Model sa vidljivo više detalja vredi uvesti i kad je malo teži od postojećeg. Varijanta koje nije bilo na ratištu nije razlog za odbijanje kad vizuelno liči srodnom tipu koji je bio, jer ga može zameniti u igri (vlasnik). Lakšu zamenu agent sam poredi sa starom snimcima iz kataloga; ako ništa nije slomljeno, zamenjuje stari model bez vlasnikovog pregleda (vlasnik). Trošak (trouglovi, materijali, crtanja i slike) izmeri pre i posle istom merom i upiši u README.
5. I 2D slika se optimizuje, takođe bez menjanja izgleda. Čuva se kao lossless WebP ([pravilo](../../../docs/ART.md#izvori-i-priprema)). Razlučivost odgovara izvornoj razmeri njene grupe igara: nije veća nego što ijedna igra crta, a ni manja od toga ([razmera](../../../docs/ART.md#razmera)). Prazne ivice se seku samo uz očuvanje sidrišta, oslonca i mera tela. Kadrovi istog aktera idu u jedan atlas, sa providnim razmakom oko ćelija. Veličinu fajla pre i posle uporedi i upiši u README.
6. 2D vojnik iz 3D lika ([skripte](../../../scripts/sprites-from-3d/run.sh), mere i svetlo su u njima) pravi se iz kataloga: priča, izgled i oružje iz adrese 3D kataloga.
   - **Poze** daje kod igre u Node-u (model, odeća, oznake, ranac, puška u šakama i animacije igre), jer ručno sklapanje u Blenderu gubi oznake, izmenjen kroj i opremu. Blender ih samo crta sa strane, ortografski, sa mestom napred za pad na lice.
   - **Naš pixel art.** Bez ove obrade crtež izgleda kao umanjen 3D snimak, mutan i bez oštrih crnih linija našeg stila. Freestyle crta crne linije od 1 px samo po obrisu, gde jedan deo tela prelazi preko drugog i gde se sreću dva materijala.
   - **Granice boja** unutar jedne slike (bluza i opasač, lice i kapa) dobijaju liniju posle, na tamnijem od dva susedna piksela čije se boje naglo razlikuju, bez usamljenih tačaka. Niži prag šara nabore tkanine, a linije po granicama delova i pregibima zauzimale su petinu vojnika i zatamnile ga.
   - **Ivica i paleta.** Ivica je tvrda, bez poluprovidnih piksela, sve slike jednog vojnika dele jednu paletu bez treperenja, a oko obrisa ide tamna linija od 1 px.
   - **Svetlo.** Delovi nose boje svojih slika, bez sive boje materijala, pod ravnomernim svetlom i suncem iz three.js, prenetim u boju, bez Blenderovog senčenja i senki: svetlo 3D kataloga i siva boja materijala davali su vojnika mnogo tamnijeg od ostalog 2D arta. Zato razlike svetline u paleti potiču od materijala, ne od senke: pomeranje tamnih boja ka hladnoj i svetlih ka toploj boji je prebojilo čizme u ljubičasto, a feldgrau u maslinasto.
   - **Temena** koja three.js deli po trouglu spajaju se pre crtanja, inače je svaka ivica granica i Freestyle crta crnu liniju oko svakog trougla.
   - **Usta cevi** u pikselima daje sam izvoz.

## 2. Merenje i razmera

1. Smer nosa, veličinu i delove meri u three.js, onako kako ih igra učitava, a ne samo u Blenderu (vidi [3D avione](../../../docs/ART.md#avioni)).
2. Razmeru odredi po pravilima [razmere](../../../docs/ART.md#razmera): telo je stvarne veličine, a izuzeci, kao bombarderi, stoje u [avionima](../../../docs/ART.md#avioni). Vozilo se meri po visini trupa; kada dužina i širina modela daju sličnu razmeru, a visina drugu (niži model, kao SU-85, ili duži i širi, kao Tiger I i T-34-85), meri se po srednjoj razmeri dužine i širine, jer se one najviše vide. Kada se razmere dužine i širine razilaze, prvo potraži deo koji model produžava, kao odstojni oklop ispred nosa Sd.Kfz. 231; posle skidanja dela veličina i cev se mere ponovo. Antena ili poklopci iznad kupole ulaze u `size`, pa se on računa do njihovog vrha. Kad izvori ne slažu mere karoserije (Ford Model A), meri se po međuosovinskom rastojanju, koje svi izvori daju isto: razmak središta točkova u modelu daje razmeru, a `size` je visina modela u njoj.
   Top se meri po delu čija se dužina zna ili koji već ima drugi model istog topa, na primer po razmaku od usta cevi do štita na [Flaku 18](../../../assets/models/weapon/cannon/flak-18/README.md), nađenom presecima uzduž cevi (presek se naglo širi na štitu), jer krakovi krstastog postolja nisu isti na svim modelima. Pravac cevi pokazuje kraj modela na kom je tanak, visok presek. Modeli autora SidewalkNZ su u metrima.
3. Model već pripremljen u metrima opiši sa `scale: 1`: bez `size` ili `scale` [učitavač](../../../core3d/loaders.js) svaki model smanjuje ili uvećava na visinu od 2 m.
4. Lik za rigovanje u Mixamo-u pripremi po [doradi 3D likova](../../../docs/LIKOVI-3D.md#priprema-za-mixamo).
5. Nov zajednički pokret preuzet sa Mixamo-a kao FBX prevedi u GLB i FBX obriši, po [novom Mixamo pokretu](../../../docs/LIKOVI-3D.md#novi-mixamo-pokret): igra pokrete učitava samo kao GLB.

## 3. Podaci i vrednosti igre

Vozilo ili avion dobija stvarne podatke i svoje vrednosti igre ([obavezan korak](../../../docs/ART.md#završetak-posla)):

- masu, najveću brzinu i naoružanje iz izvora, sa `source` i `note`, u [modelStatistics](../../../data/modelStatistics.json), koji prikazuje [enciklopedija](../../../pages/enciklopedija.html); pravila su u [STATISTIKE](../../../docs/STATISTIKE.md). Pre upisa potraži tip po imenu i id-u: postojeći zapis se dopunjuje, jer drugi ključ istog imena u JSON-u tiho briše prvi;
- brzinu, izdržljivost, vatrenu moć i bombe izvedene iz tih podataka, u [modelPerformance](../../../core/gameplay/modelPerformance.js), da se modeli razlikuju u igri.

Vrednost koje nema u izvoru procenjuje se po srodnim modelima i označava kao procena ([pravilo istorije](../../../docs/DOCS.md#rad-agenata)).

## 4. Katalog i igra

1. Napravi opis modela i priču u katalogu pre ulaska u igru, po [pravilima kataloga](../../../docs/KATALOG.md#dodavanje-priče). Svako stanje mora moći da se uključi dugmetom, a letelica u mirovanju leti u mestu.
2. Kada asset ulazi u igru, poveži isti resurs u svim potrošačima ([obavezan korak](../../../docs/ART.md#završetak-posla)). Tekst koji igrač vidi, poput naziva u izboru, prvo predloži vlasniku.

## 5. Provere

1. **Obavezno (vlasnik):** svaki model koji enciklopedija povezuje, i nov unos u `data/theatre/` sa modelom, dobija sličicu u njenoj koloni modela: `node scripts/thumbnails.mjs <adresa u katalogu>`, pa se sličica pogleda. Uvoz bez nje nije gotov; test u [encyclopedia.test.js](../../../tests/unit/encyclopedia.test.js) pada dok neka fali.
2. Pokreni `node scripts/check-project.js`. Testovi kataloga i modela koje izmena dotiče, uključujući pokrivenost kataloga i učitavanje opisa modela, pokreću se po [pravilima rada](../../../docs/DOCS.md#rad-agenata).
3. Vlasniku daj adresu priče u katalogu (`http://localhost:8080/pages/catalog.html#...`) i reci šta nisi video na ekranu.

# PLAN

Otvoreni poslovi projekta, bez istorije.

| # | ID | Posao | Status |
|---|---|---|---|
| 45 | [BRZI-PLAY-AGAIN](#brzi-play-again) | Ponovna partija koristi već pripremljene resurse u 2D i 3D igrama o Drugom svetskom ratu | 📋 TODO |

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

Urađena stavka se briše, a trajne odluke idu u matične dokumente. ID-jevi se ne koriste ponovo. [Podela znanja](DOCS.md#gde-pripada-znanje)

<a id="brzi-play-again"></a>
## BRZI-PLAY-AGAIN · Ponovna partija bez ponovne pripreme nivoa

Obim su 2D i 3D igre o Drugom svetskom ratu. „Play Again” otvara čistu partiju. Plaćena igra ponovo prikazuje uvod i naplaćuje žeton tek na Startu ili izboru načina igre. Besplatna igra prati svoj način početka. Brzi postupak se uvodi po jednoj igri.

**Polazište prema kodu na `6aee3525`.** [„Play Again”](../scenes/main.js#L159) zatvara staru scenu i ponovo izvršava [`init` i `imagesLoaded`](../scenes/SceneManager.js#L53). [Keš modela](../core3d/assets/models.js#L7) već može vratiti pripremljen model, dok [`Scene3D.end`](../core/Scene3D.js#L173) oslobađa resurse sa grafičke kartice. Zato se za svaku probnu igru prvo utvrđuje koji se konkretan skupi posao ponavlja, uključujući izradu geometrije, pripremu slika, slanje tekstura na karticu i pripremu fizike.

1. [ ] **Proveri put ponovne partije u probnim igrama.** Pokreni prvi ulazak i „Play Again” na istom mobilnom prikazu. Odvoji čekanje do uvoda od čekanja između Starta i prvog kadra. Utvrdi da li se ponavlja zahtev za resursom, dekodiranje, crtanje pozadine na pomoćno platno, priprema WebGL-a ili izrada nivoa i kolizija. Uvedi proveru konkretnog poziva koji se preskače, uz postojeći tok testiranja igre. Trajanje u simuliranom telefonu služi poređenju, a procena stvarnog ubrzanja traži probu na uređaju.

2. [ ] **Zadrži čist restart i uvedi ponovno korišćenje kroz probne igre.** [`SceneManager`](../scenes/SceneManager.js) i dalje može napraviti novu scenu sa novim [`GameSession`](../core/runtime/GameSession.js) i svetom partije. Probna igra predaje samo resurse koje izričito ume da prenese, tako da ih završetak stare scene ne oslobodi. Stara sesija gasi oba sata, unos, zvukove i zakazane efekte. Kasni rezultat koristi referencu na sesiju kojoj je pripadao. Brzi put važi samo za istu igru i odgovarajuće uslove prikaza. Otkazivanje, napuštanje igre i prelaz na redovno pokretanje oslobađaju neprihvaćene resurse tačno jednom.
   Test pokriva dupli klik, promenu adrese tokom restarta, završetak starog zahteva posle početka nove partije i odbijen prenos. Proveri da „Play Again” otvara uvod bez trošenja žetona i da Start troši tačno jedan.

3. [ ] **2D proba u Ustanku.** Zadrži stvarno završene i ponovo upotrebljive resurse iz [`Battlefield`](../scenes/uprising/Battlefield.js#L44), kao što su dekodirane slike ili neizmenjeni slojevi ako je prikaz iste veličine. [`nextRound`](../scenes/uprising/Main.js#L429) služi kao izvor postojećih operacija čišćenja terena i postavljanja posada. Nova partija ide od Grahova uz rezultat 0:0, prvi potez, početni vetar i teren bez kratera. Za svaki sledeći nivo i sloj koji se menja koristi odgovarajuću novu kopiju.
   Pregledački test prelazi iz kasnije runde u poraz pa u novu partiju. Potvrdi ponovnu upotrebu istog dekodiranog resursa ili gotovog sloja, preskakanje ponovljenog skupog poziva iz koraka 1 i novi početni raspored. Pokreni ciljane testove Ustanka.

4. [ ] **Prva 3D proba u Rajlovcu.** [Inicijalizacija terena](../scenes/rajlovac/Main.js#L259) ponovo pravi teren i pistu, a [bunker](../scenes/rajlovac/Main.js#L356) učitava izravno mimo keša pripremljenih modela. Ograniči prvu probu na resurse terena, piste i bunkera koji se pokažu kao ponovljen posao u koraku 1. Proveri prenos geometrija, tekstura i materijala mimo [čišćenja stare scene](../core/Scene3D.js#L192). Nova partija dobija sveže upite sudara, igrača, stražu, stanje aviona i alarm, a osvetljenje i početne pozicije postavlja prema opisu nivoa.
   Pregledački test ponavlja više partija i potvrđuje da se izabrana priprema više ne izvršava, da teren i bunker rade kao prepreke i da su početni položaji, alarm i stanje aviona ispravni. Na izlasku proveri oslobađanje grafičkih resursa prema [postojećem testu curenja](../tests/smoke/leaks.spec.js).

5. [ ] **Provera složenije 3D igre u Kraljevu.** Tek kad radi prenos grafike u manjoj sceni, odvoji nepokretni teren od promenljivih zaklona i tragova u [inicijalizaciji Kraljeva](../scenes/kraljevo/Main.js#L115). Nova partija dobija svež [`PhysicsWorld`](../core3d/physics/PhysicsWorld.js#L18), fizička tela iz početnog opisa i nove tenkove, borce i tajmere. Porušene vreće, razbacani predmeti i prikaz oštećenja pripadaju staroj partiji. Fizička tela i kontaktne prijave oslobađaju se sa svetom koji ih je napravio. [Učitavanje delova po potrebi](../core3d/assets/piecesOnDemand.js) preuzima nova sesija.
   Proveri da se obnovljeni zaklon vidi i stvarno zaustavlja tenk i da staro pojačanje ili kasno učitan deo ne ulaze u novu partiju. Potvrdi da se priprema bar jednog skupog statičnog resursa iz koraka 1 preskače, a da broj tela, akcija i grafičkih resursa ne raste sa ponavljanjem.

6. [ ] **Proširi na ostale igre o Drugom svetskom ratu po potvrđenoj koristi.** Uključi brzi restart igru po igru, prema tome koji se deo pripreme stvarno ponavlja i može bezbedno da se ponovo koristi. Za svaku uključenu igru proveri ponovnu partiju, novu naplatu po potrebi, povratak na naslovnu i prelazak u drugu igru. Ako nema ponovljenog posla koji ovaj pristup uklanja, zadrži redovni postupak.

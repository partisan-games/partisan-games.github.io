# ART

Pravila izrade arta. Mere, poreklo i priprema pojedinačnog resursa stoje uz sam resurs (`generation.json`, `source.json`, README modela), izbori pojedinih igara u README-u foldera igre (`scenes/<igra>/README.md`), otvoreni poslovi u [PLAN-u](PLAN.md), a provere u [TESTING](TESTING.md#granice-provera). Ovde se ne vodi dnevnik dorada niti opis gotovih resursa.

## Izvori i priprema

- **Novi 3D modeli dolaze od vlasnika.** Codex dorađuje postojeće modele i teksture; kad modela nema, igra koristi najbliži postojeći, po potrebi dorađen.
- **Codex ne ume pouzdano da crta.** Ručno precrtavanje kvalitetnih likova, lica i prirodnih poza nije mu pouzdana sposobnost; tehničku obradu piksela (promenu palete, programsko docrtavanje) ne predstavljati kao precrtavanje niti kao zamenu za generator ili crtača. Pouzdan je u pakovanju atlasa, providnosti, merenju, povezivanju animacija i zaštiti postojećih piksela.
- **Prvo postojeći resurs.** Pre izrade duplikata potraži odgovarajući resurs. Izvorne sličice iz zbirke ideja ne idu direktno u igru ni katalog: obraditi, precrtati u usvojenom stilu, animirati, pa svuda povezati isti završni art. Pakovanje originala u atlas, pomeranje isečaka i animiranje gusenica nisu precrtavanje; proceduralni pokret dolazi tek na precrtan art.
- **Ekonomično generisanje.** Pre generisanja popiši potrebne poze i postojeće potrošače. Povezane poze istog lika generiši zajedno dok ostaje dovoljno detalja po figuri, a broj ćelija prilagodi izlaznoj rezoluciji alata. Registraciju i pakovanje koriguj lokalnom skriptom; između generacija ponavljaj samo problematičan crtež.
- <a id="generisan-pixel-art"></a>**Generisan pixel art lažira mrežu.** Generator crta piksele nejednake veličine i meke prelaze. Pre upotrebe nađi stvarnu veličinu piksela i pomak mreže, svakoj ćeliji daj najčešću boju (ne prosek), svedi boje na paletu uzora i ukloni poluprovidne rubove gde ugovor arta traži tvrdu ivicu. Mrežu biraj po prirodnoj gustini crteža; gušće sabijanje briše detalje. Zahtev generatoru zadaje brojeve umesto prideva (visina figure u pikselima, broj boja, smer svetla), a svi resursi jednog stila dobijaju istu stilsku rečenicu i isti uzor. Rezultat se proverava merenjem: broj boja i jednaka veličina svakog piksela ([izvor](https://mopan.ai/blog/how-to-make-real-pixel-art-games-with-ai); primer: [sabijen i na svojoj gustini](https://d2xgca3wj83hg6.cloudfront.net/storage/v1/object/public/user-assets/blog/c07bf3f2e8720852d2c71d7fb39c45895697a829339315b01f0404005b4f977a-1810x506.png)).
- **Odbijena generacija.** Zabeleži pokušaj uz resurs. Za lice najpre primeni pravilo tekstualnog zahteva bez slika ispod; ako je i taj pokušaj odbijen, pređi na sledećeg lika. Ne prekidaj ceo prolaz, ne menjaj prihvaćeni art i ne predstavljaj nedobijenu sliku kao završen posao.
- **Čuvanje.** Konačni art ide po vrsti opreme u [game-ready](../assets/images/game-ready/), u folder nazvan po sadržaju, bez sufiksa `-reserve`. Izvor, stvarni prompt, poreklo, hashovi i ponovljiva priprema ostaju uz resurs. Slike su lossless WebP sa sačuvanom bojom ispod providnih piksela (`exact`); igra i katalog ih učitavaju direktno.
- **Prolaz nije kvalitet.** `game-ready`, nov atlas, različiti hashovi i prolaz testova ne dokazuju kvalitet, prirodan pokret ni vlasnikovo prihvatanje.

## Uniforme

<a id="mapa-uniformi"></a>

**Mapa uniformi.** Obavezna vizuelna referenca za nemački i partizanski 2D i 3D art. Uniforme, opisi, slike i projektni art koji im odgovara su zapisi u [uniforms](../data/theatre/uniforms.json), a ljudima ih sa slikama prikazuje [enciklopedija](../pages/enciklopedija.html#poljske-jednobojne-uniforme). Izaberi uniformu prema organizaciji, rodu, jedinici, mestu i datumu i otvori sliku u punoj veličini pre crtanja. Levo/desno u opisu slike označava položaj na slici, a strana oznake na telu uvek je iz ugla vojnika.

<a id="pravila-mape"></a>

**Pravila mape.** Jedna uniforma je jedan zapis, sa više slika; nova slika ide u zapis svoje uniforme, a nov zapis samo za drugačiju uniformu ili varijantu. Uniforma određene jedinice dodaje se tek uz njen vizuelni izvor. Za običnog borca uzor je vojnik, ne oficir ni general. Crno-bela fotografija ne potvrđuje boju.

**Izvori.** Pre nove online pretrage otvori [indeks izvora po detaljima](references/ww2-yu/nemacke-uniforme/IZVORI.md). [Istorijske beleške](references/ww2-yu/nemacke-uniforme/istrazivanje.md) sadrže krojeve M36–M44, razlike kapa i oznaka, podatke o jedinicama u Jugoslaviji i ograničenja izvora. Poreklo slika je u [sources.json](references/ww2-yu/nemacke-uniforme/sources.json) i [pregledu Bandenkampfa](references/ww2-yu/bandenkampf/README.md).

- **Naziv.** Za naziv kataloškog izgleda dovoljna je jasna sličnost sa uniformom u [mapi](#mapa-uniformi). Piše se „nemačka pešadija”, ne „Heer”; SS, poljska ili skakačka uniforma navode se kada ih crtež prepoznatljivo prikazuje. Naziv nije tvrdnja o jedinici u konkretnoj bici, kao što ni generički nacrtan brod nije potvrda istorijske klase; bataljon, divizija i čin ne izvode se iz naziva nivoa, a civilni mantil ne znači Gestapo.
- **Referenca pre crtanja.** Pre svakog nemačkog crteža, teksture, varijacije, posade ili palog borca pročitaj [mapu](#mapa-uniformi) i pregledaj stvarni vizuelni izvor; novi izvori se upisuju u [indeks izvora](references/ww2-yu/nemacke-uniforme/IZVORI.md). Postojeći art i kolorizacije nisu dokaz istorijske boje.
- **Fotografski uzor svakog lica.** Svakog novog lika i svaku novu varijaciju lica prvo zasnovati na konkretnoj istorijskoj fotografiji, ne na izmišljenom AI identitetu ili postojećem 3D licu. Sačuvati fotografiju ili proverljivu adresu, poreklo, datum, poznati identitet i ograničenja. Crte lica smeju se prilagoditi radi varijacije, ali boje kože, očiju i kose moraju imati istorijsko uporište u izabranom uzoru; ne izmišljati ih radi raznolikosti. Crno-bela fotografija ne potvrđuje te boje: pronaći izvorni kolor snimak ili drugi pouzdan podatak, a nepotvrđeno ne predstavljati kao činjenicu. Poreklo osobe proverava se iz izvora, ne nagađa se iz lica; nacionalnost i uniforma same ne određuju pigmentaciju. Fotografija je obavezni istraživački uzor, a način slanja generatoru određuje pravilo ispod (vlasnik).
- **Posle prvog odbijanja generatora.** Za traženo lice sledeći zahtev poslati samo kao detaljan tekstualni opis, bez fotografije i drugih slikovnih priloga (vlasnik). Opis izvesti iz pregledanog fotografskog uzora: vidljive crte, boja kože, kose i očiju samo koliko ih izvor potvrđuje, izraz, stil i raspored na teksturi. Uzor ostaje sačuvan u projektu; tekstualni zahtev ne ukida istorijsko uporište niti daje dozvolu za izmišljanje nepotvrđenih boja. Kada je traženo samo lice, kapu, kosu, uniformu i ostale piksele sačuvati maskom.
- **Uklapanje kože pri zameni lica.** Izmeri postojeću paletu kože i zadaj je generatoru; pri pripremi uskladi nijanse i prelaz ka ušima i vratu. Proveri razliku boje prema osnovi i piksele na ivici zakrpe: sama maska i očuvani okolni pikseli ne sprečavaju izgled nalepljenog lica. Prilagođavanje odobrenoj paleti modela beleži kao likovnu obradu, ne kao dokaz istorijske pigmentacije.
- **Uši na UV-u glave.** Granice crteža uha proveri prema stvarnim trouglovima uha, uz oba profila i zadnji poluprofil: široko nacrtano uho može preći na potiljak i izgledati razmazano. Sačuvaj nizak kontrast unutrašnjosti, prepusti obris geometriji i lokalnom maskom očuvaj odobreno lice. Popravka kože ne sme obrisati kosu iza ušiju: proveri kontinuitet frizure ispod kape prema portretnom uzoru i spoj leve/desne UV ivice na potiljku. Primer su [popravke Titovih ušiju i kose](../assets/images/sources/partizani/tito-face-1943/README.md).
- **Istorijske oznake svih regularnih vojski.** Nemačka, italijanska i druge regularne uniforme moraju imati potvrđen kroj, opremu i oznake koje se mogu videti u datoj pozi i razmeri; generička jednobojna odeća nije završen istorijski komplet. Pre crtanja proveriti vojsku, rod i period na fotografiji, muzejskom predmetu ili izvornom priručniku; čin i jedinicu samo kada su potvrđeni. Oznake kragne, grudi, naramenica i pokrivala glave crtaju se na stvarnom mestu, u odgovarajućoj veličini, bez izmišljanja ili preuveličavanja. Važe i pri ogledanju i kroz sve radnje; zaklonjena ili premala oznaka sme izostati, ali se ne premešta radi vidljivosti.
- **Boja i šara.** Partizanska odeća sme se kombinovati sa zaplenjenim komadima. Regularne vojske čuvaju propisanu boju i šaru potvrđenog prikaza; pixel art menja način crtanja, ne boju. Šinjel je zimska uniforma.
- **Jednobojna tkanina** ima jednu osnovnu boju i blage nijanse uz nabore i šavove; široke fleke i jak kontrast izgledaju kao maskirna šara. U 3D glavno senčenje daje svetlo scene.
- **Metapodaci.** Prepoznata uniforma dobija `uniform` iz [zajedničkih podataka](../core/actor/uniforms.js), prema [ugovoru kataloga](KATALOG.md#uniforma-i-pripadnost). Opis uniforme sledi ono što se na crtežu vidi; jedinica samo uz vidljive oznake ili istorijsku ličnost. Za partizane i četnike dovoljan je opšti opis mešovite odeće.
- **Petokraka na partizanskoj kapi** stoji samo napred, na sredini prednje strane kape — na fizičkom mestu, ne na sredini obrisa u slici. Ako je perspektiva, zaklon ili razmera ne pokazuju, izostavlja se; nikad se ne premešta na bok, teme ili potiljak radi vidljivosti. Proverava se u svakoj pozi, u 2D i 3D.

## Stil

Ceo projekat ima jedan stil, realističan piksel art: ozbiljna odrasla lica i uverljive proporcije, bez karikature i bez fotorealizma. Nivo ne dobija zaseban stil.

**Realističan ne znači fotorealističan.** Znači da lik nije karikatura, nije stilizovan niti anime i čuva normalne ljudske proporcije. Crtež jeste piksel art, sa jasno oblikovanim grupama piksela; ne približava se fotografiji.

- **Uzor za 2D pešadiju** je [izvorni crtež](../assets/images/armies/) i skup prihvaćenih 2D likova, npr. [bočni partizani](../assets/images/armies/partizani/vojnici/): prigušeni zemljani tonovi, jasno odvojeno svetlo i senka, selektivna tamna kontura. Osvetljene ivice i šavovi koriste tamniji ton materijala, bez debelih crnih traka; glatka ilustracija odskače od igre. Uzor bira figure iste perspektive i poredi se na 1:1 u katalogu.
- **Crtati za veličinu u igri:** čitljiva silueta, usklađena paleta i senčenje. Pre generisanja izmeri vidljivu figuru uzora i uporedi probni crtež uz nju pri istoj fizičkoj razmeri, i u igri i u katalogu. Razlučivost izvora nije gustina crtanih detalja: smanjivanje detaljne ilustracije ne daje jednostavne grupe piksela postojećih likova. Uvećana ilustracija koja se ne čita kao mali sprite nije upotrebljiva.
- **Senčenje.** Jedno svetlo, istog smera kao u uzoru, u ravnim grupama piksela; bez jastučastog senčenja (tamni obod oko svetlog središta), pruga i usamljenih piksela. Tonovi jednog materijala menjaju i nijansu: senka ide ka hladnijoj, svetlo ka toplijoj. Vrednost je važnija od nijanse, pa čitljivost proveri i na crno-belom snimku ([izvor](https://mopan.ai/blog/how-to-make-real-pixel-art-games-with-ai); primeri: [jastučasto, pruge, šum i ispravno](https://d2xgca3wj83hg6.cloudfront.net/storage/v1/object/public/user-assets/blog/8cfd27ec15464d495784e3b589acc54124036358658e452e5802d1dcffa0855a-1480x400.png), [tonovi bez i sa promenom nijanse](https://d2xgca3wj83hg6.cloudfront.net/storage/v1/object/public/user-assets/blog/15be87d31f346597a47569d53a83f8473629e0944c45da59ef7cad2cb77d8b62-1496x1122.png)).
- **Čiste linije.** Kontura bez lomova: prava linija ima stepenike iste dužine, a kriva menja njihovu dužinu postepeno, bez kratkog stepenika između dugih i bez piksela koji štrči ([izvor](https://www.makeuseof.com/how-to-make-pixel-art-beginners-guide/); primer: [ravne i neravne linije](https://static0.makeuseofimages.com/wordpress/wp-content/uploads/2020/12/guide-to-pixel-lines.png)).
- **Efekti u bojama palete.** Sjaj lampe ili vatre crta se kao 2–3 ravna prstena, svaki tamniji od prethodnog, a ne kao providan krug; čestice i bljesak tamne kroz boje palete, korak po korak, umesto da blede providnošću. Providnost pravi boje van palete i ne osvetljava ništa ([izvor](https://mopan.ai/blog/how-to-make-real-pixel-art-games-with-ai); primer: [baklja pre i posle](https://d2xgca3wj83hg6.cloudfront.net/storage/v1/object/public/user-assets/blog/e23e217860ca7be3e976df7c681c476e62fb0f77a3be57b8535a546873cc35d0-1860x1374.png)).
- **Dorada ne menja stil.** Bolji crtež zadržava paletu, proporcije i karakter prihvaćenog. Za likove The Germans Advance dorada je tačno dvostruka rezolucija, sa vidljivim pikselima i stepenastim konturama, bez glatkih SVG kontura. Ne smanjivati crtež na staru rezoluciju pa uvećavati.
- **Identitet.** Zaseban lik zadržava svoje lice, opremu i siluetu kroz sve radnje i jasno se razlikuje od lika čiji je stil uzet za uzor.
- **Varijacije menjaju i lik.** Svaka nova varijacija uniforme dobija i prepoznatljivo drugačije lice, kosu ili obrve; sama promena boje odeće nije dovoljna. Novi izgled lica zadržava se kroz sve radnje i poglede te varijacije, u istom realističnom pixel art stilu.
- **Izgled neprijatelja.** Neprijatelji u ovoj ratnoj igri treba da deluju ozbiljno, zlokobno i preteće, sa bar blago krvoločnim izrazom lica: odrasle proporcije, hladan i surov pogled, napeta vilica i uverljiv borbeni stav. Izbegavati detinjasta okrugla lica, bezazlen izraz, šake kao rukavice i izgled simpatične igračke. Pretnju postići ljudskim izrazom i držanjem, uz očuvan identitet svakog lika, bez groteske, stalnog kezanja i karikaturalno uvećanih crta; isti realističan stil važi za sve frakcije. Prihvaćen uzor jačine izraza je [Strelac](../pages/catalog.html#3d/vojnici/nemci/strelac/feldgrau), sa [pregledom lica izbliza](../assets/models/character/soldier/german-lowpoly/pixel-art/face-preview.webp): hladan, surov pogled i blagi prezir. Taj izraz primeniti na različita neprijateljska lica uz očuvan identitet svakog lika.

**Bez improvizovanog arta.** Oblici nacrtani kodom, kao elipsa umesto kratera, i improvizovana animacija, kao trzaj iz koda, pozajmljen red ili pomeren blesak, nisu art, ni za probu. Prvo se traži postojeći crtež iste stvari u `assets/images` i drugim igrama; kad ga nema, igra zadržava ono što je imala, a u PLAN ide zahtev za pravi art. Dok Codexov crtež ne stigne, sme se koristiti izvorni crtež iz `assets/images/armies`. Improvizacija je dozvoljena samo kad je vlasnik za tu stvar izričito zatraži.

**Igra ne menja izgled aktera.** Akter u igri izgleda kao u katalogu: bez prebojavanja, zamene palete, uniformi u više boja i nasumične veličine u radu; raznolikost daju prave varijante arta. Filter cele scene, kao sepija bunkera u Ustanku, nije izmena aktera i ostaje.

## 2D akteri

### Razmera

Telo ima mere u metrima. U [katalogu](../catalog/scales.js) svi 2D vojnici su na 100 px/m, pa stojeća figura od 1,8 m ima 180 px; visina se meri po vidljivoj figuri, bez margina. Osnovne projekcije priča su 40 px/m za profil i pogled odozgo i 100 px/m spreda. Razmeru zadaje projekcija cele figure, a prikaz čita `pixelsPerMetre` iz metapodataka resursa, ne fiksnu vrednost. Delovi koje sprite crta uz telo dobijaju veličinu u metrima kroz projekciju, ne u pikselima.

Čovek je visok oko 1,8 m i to je mera svake igre; odozgo se meri širina ramena, oko 0,55 m, ne dužina sprite-a. `pxPerMeter` igre bira se tako da joj ljudi imaju 1,8 m, a sve metarske vrednosti (veličine, pomaci, brzine) dele se istim faktorom, bez posebnog odnosa za jednu daljinu. Art nacrtan van stvarne veličine uz ljude (Somua, PaK, avioni Visa, mine Bunkera, S-čamac Čamca) zadržava nacrtanu veličinu. Slika se nikad ne smanjuje ispod px/m kojim je crta ijedna igra: osnovna razmera je bar najveća od njih, sa zumom.

Igra i katalog dele jedan atlas sa dovoljno detalja za najveći uobičajeni prikaz i čitljivom siluetom pri najmanjem. Probnu pozu proveri na oba kraja raspona pre animiranja; tek ako mala veličina izgubi čitljivost, isti akter dobija pojednostavljen prikaz sa istom logikom i stanjima. Veći izvori se pripremaju bez uvećavanja sitnog rastera; posle promene atlasa obnoviti priključke i manje kopije.

### Crtež i animacija

- **Kadar iz prvog lica:** pre crtanja proveri da li se vide 3D ruke i oružje ili gotova 2D slika preko ekrana. Za zamenu 2D kadra (kao `savo.png` u [FPSRenderer](../core3d/actor/FPSRenderer.js)) nacrtaj celu istu perspektivu ruku i puške, uz postojeću veličinu, sidrište i providnost; UV teksture 3D modela ne zamenjuju taj kadar. Prednji nišan i tačku na osi sanduka zabeleži uz art: polazište je produžena osa usmerena ka centru ekrana; dogovoreni mali optički pomak vodi se uz art kao deo bočnog odstupanja, da prati razmeru prikaza. Cela puška ostaje malo ispod slobodnog nišana na ekranu i pri kretanju, a odsečeni rukav uz donju ivicu, uz očuvane proporcije i oštre piksele.
- **Pre izmene** utvrdi identitet, pogled, smer, razmeru, sidrište, oslonac i šta sme da se menja. Sačuvaj prihvaćene delove: za ograničen pokret proveri piksele van dozvoljene maske. Nova poza ne menja razmeru postojećih kadrova; poze jednog lika dele razmeru i registraciju.
- **Mirovanje** ne sme da se trese: kroz ceo `idle` uporedi čizme, vrh glave, ramena i oružje. Dovoljan je jedan registrovan kadar sa diskretnim disanjem. Pri stabilizovanju ne prelepljuj trake preko ruku i oružja — lomi ih.
- **Hod** prati pređeni put i smer na ekranu, uz smenu oslonca i mirno oružje.
- **Glavu** registruj po kapi ili licu, ne po najvišoj tački siluete: oprema, poput spremnika puškomitraljeza, može je nadvisiti.
- **Odvojeni deo** (cev, kupola) uporedi sa starim crtežom u sklopu celog aktera; ne razvlači ga nezavisno po širini i visini da popuni pravougaonik.
- **Telo, pokretni delovi i efekti su odvojeni.** Metak i plamen izlaze iz stvarne cevi; bomba ostaje u šaci do otpuštanja; ogledanje prati ceo sklop i tačke događaja. Rov i teren nisu deo figure. Pri paljbi spreda cev gleda ka posmatraču, pa nema letećih metaka, samo bljesak i zvuk.
- **Atlas** ima najmanje 4 providna piksela oko svake ćelije (`gutter`), da susedni rub ne izađe kao crta pri uvećanju. Alfu i rubove proveri na neprozirnoj podlozi; slab generisani veo ukloni na izvoru, ne razmerom u rendereru.
- **Providnost unutar figure.** Uklanjanje generisanog vela prema boji može izbrisati i tamne senke uniforme (potvrđeno na atlasu italijanskog strelca 04). Sačuvaj neprozirnu unutrašnjost siluete; provera samih razmaka nije dovoljna. Pregledaj sve kadrove na jarkoj kontrastnoj podlozi, uz očuvane otvorene razmake između udova i opreme.
- **Zatvorene rupe.** Otvor povezan sa spoljašnjom pozadinom neće otkriti popunjavanje zatvorenih rupa: na istom atlasu tako je ostala izbrisana kragna. Kragnu, šake i uske spojeve proveri i u uvećanju kroz svaki kadar; umanjeni pregled celog kompleta nije dovoljan.
- **Tenk** ima vožnju sa gusenicama koje stoje dok stoji, prate smer i ponavljaju se bez skoka. Posada na vozilu ima prirodan odnos glave, tela i vozila, bez karikaturalnog uvećanja. Propeler menja projekciju oko osovine, ne okreće se kao ploča.
- **Završna poza** mora reći igraču šta se desilo: rupe na zidu ostaju dok zid stoji, pogođeni komandir pada preko kupole i ostaje vidljiv.

### Kompletan lik i pogledi

Cilj je kompletan lik sa klipovima `idle`, `walk`, `run`, `attack`, `hit` i `dead` ([imena](ARHITEKTURA.md#standardna-stanja-aktera)). Neprijatelji — Nemci, Italijani i četnici — imaju borbene poze i bočno i spreda; partizani su frakcija igrača i dovoljan im je bočni pogled. Radnje odgovaraju ulozi: zastavnik nosi zastavu, nenaoružana posada radi.

Svaki atlas nosi `view`: `side`, `front` ili `rear`, smer crteža u borbi nezavisno od projekcije nivoa. Drugi pogled je zaseban nacrtan atlas iste osobe; hod i trčanje dele se među pogledima. Isti vojnik sa više pogleda je jedna stavka kataloga, a `artViews` menja atlas uz istu visinu, oslonac i kadriranje. Posle napada ili pogotka vraća se prethodni korak ili trčanje. Pri doradi proveri svaku radnju u oba pogleda: nov atlas jednog ne popravlja drugi. Klip punjenja važi samo za oružje koje je nacrtano.

### Pali borci i olupine

- Vojnik u stanju `dead` i vozilo kao olupina služe i kao scenografija palih i uništenih; poseban crtež ne treba. Takvi rekviziti nemaju sudar ni borbenu logiku, ne miču se, a uniforma, pogled i oprema odgovaraju bojištu.
- Pali borac ima opuštenu vilicu i šake, oslonac tela i asimetrične udove; ne izgleda kao da spava. Ubijen metkom ima trajne tragove pogotka i krvi na odeći, na istom mestu kroz sve poze pada, i malo krvi i blata ispod tela.
- Pre izvoza isprati svaki vidljiv ud od ramena do šake i od kuka do čizme; ud iza tela crta se samo koliko se vidi. Anatomiju proveri uvećano, čitljivost u veličini igre.

## 3D

Postupke pripreme i dorade modela vodi [obrada 3D modela](OBRADA-3D.md); ovde su pravila izgleda.

- **Odeća, oznake i lice su odvojeni.** Za aktere sa tim izborima u katalogu crtaj osnovnu odeću bez ugrađenih oznaka čina i bez spojenog lica; čin i lice imaju zasebne teksture i izbore. Imenovani lik dobija odgovarajući nacrtani komplet oznaka, ne praznu uniformu kao završnu zamenu. Pri zameni uniforme proveri i samostalnu promenu lica i oznaka, kao i povratak prethodne kombinacije.
- **Geometrijski simboli i zajednički UV.** Krst, orao ili druga oznaka mogu biti zasebni trouglovi istog materijala kao odeća. Izmeri njihove UV delove: tamna površina novog atlasa i bez nacrtanog simbola može zadržati njegov prepoznatljiv oblik. Na te delove pripremi tkaninu, a nove oznake poveži odvojeno postojećim slojevima. Pre docrtavanja džepova proveri da li prednja i zadnja strana dele UV; inače se džepovi mogu pojaviti i na leđima.

- **Low poly, bolji izgled.** 3D ostaje low poly; realističnost daju boje, mat i sjajni materijali i teksture, ne teži modeli. Pre ulaska u katalog ili igru trouglovi modela se porede sa istom vrstom u upotrebi (tenk 1–9 hiljada, poljski top oko 4,8 hiljada, pištolj oko 140): znatno teži model ne ulazi, a zamena se predlaže samo low poly modelom.
- **Odobren nivo detalja vojnika.** Vlasnik je prihvatio [Maršala Tita](../pages/catalog.html#3d/vojnici/partizani/drug-tito/marsalska-1944/goloruk) kao optimalan uzor za igru: 4.319 trouglova osnovne mreže, od toga glava 2.422, a telo i kapa 1.897; sa oznakama ukupno 4.492. Čuvati detaljnije lice uz jednostavno telo; prethodno smanjenje glave na 779 trouglova bilo je pregrubo. Ovo je uzor odnosa detalja za slične likove, uz proveru ukupnog troška scene.
- **Optimalan prikaz.** 3D model po pravilu nosi optimalniji prikaz: obojen materijal ili pixel art teksturu. Obična, fotografska ili ponavljajuća tekstura ulazi samo izuzetno (vlasnik); modeli sa njom su redom izrade u [AR-51](PLAN.md#ar-51).
- **Pixel art tekstura.** Uzor je [Koča · Pixel art](../pages/catalog.html#3d/vojnici/partizani/koca/pixel-art): nove teksture u paleti 2D arta, oštri pikseli, postojeći UV, geometrija, kostur i pokreti. Proveri teksturu izbliza i u pokretu, i šavove na modelu: boju tkanine produži preko ruba UV ostrva da prazan atlas ne uđe u šav. Postupak vodi [veština za 3D pixel art](../.agents/skills/game-actor-art-3d/SKILL.md). Uzor za Kočino lice je [portret iz Drvara, 1943.](../assets/images/sources/partizani/sutjeska-pixel-art/koca-popovic-drvar-1943.jpg)
- **Rekviziti** su u metrima, sa osloncem na Y=0 i dokumentovanim priključcima; statični sklopovi su GLB bez kostiju i skrivenih delova. Pre izvoza proveri visinu vrata prema čoveku i dodir sa tlom. Arhivske slike nisu runtime teksture.
- **Slike modela** su WebP: fotografija sa gubitkom, jer je lossless višestruko teži bez vidljive razlike, a pixel art bez gubitka ([postupak](OBRADA-3D.md#obavezne-optimizacije)).
- **Boje oružja**: oružje ostaje low poly, a realnije izgleda u pravim bojama: drvo tamni orah, metal bruniran čelik, bez plastičnog sjaja. Delovi se prepoznaju po materijalu, tako što se u Blenderu svaki materijal oboji drugom bojom. Boja GLB modela (npr. bomba s drškom) menja se u `baseColorFactor` u njegovom JSON delu, kao linearna vrednost, uz `metallicFactor` i `roughnessFactor`; boja FBX modela menja se po materijalu ([fbx-patch.py](../scripts/fbx-patch.py) `--set ime:DiffuseColor=...`, sRGB).
- **Bljesak pucnja** izlazi iz izmerene tačke cevi: puška nosi `tip` u držanju, pištolj `tip` i osu `barrel` ([oružja](../core3d/actor/weaponModels.js)), izmerene na samom modelu; okvir celog oružja zahvata i dršku, pa procena iz njega spušta bljesak ispod cevi. Pucanj polazi u trenutku trzaja u klipu, a pištolj tek kad je ruka podignuta u nišan ([merenje](../core3d/actor/characters/CharacterModel.js)). [Bljesak od čestica](../core3d/actor/BarrelFlash.js) je usmeren niz cev; za pušku su iskre gusto zbijene i sitne slike vatre koje se pri izlasku nadimaju a ne razvlače, jer retke ili razvučene iskre izgledaju kao odvojene varnice, a krupan i dug plamen kao bacač plamena.
- **Boja vozila** je istorijska boja vojske i perioda, malo posvetljena ka beloj kao kod maketara, zbog efekta razmere (`from_afar` u [paint-vehicles.py](../scripts/paint-vehicles.py)): scena nema izmaglicu ni odbijeno svetlo, pa bi prava Dunkelgrau bila tamna mrlja (vlasnik).
- **Senke u uglovima** modela bez slika upečene su u boju temena: procepi, prostor oko točkova i ispod nadgradnje tamniji su koliko im model zaklanja nebo, bez novih trouglova i bez cene u igri ([postupak](OBRADA-3D.md#senke-u-uglovima)).
- **Oznake vojske** su dodaci, a ne deo modela ([postupak](OBRADA-3D.md#oznake-vojske)): nemački krst i broj kupole, crvena zvezda, bela zvezda zapadnih saveznika, američka zvezda sa trakama, kao pixel art. Model nosi oznake svoje vojske, a katalog nudi i partizanske; vozilo koje je služilo drugoj vojsci nosi njene oznake (zaplenjeni Panhard nemačke). Kamioni i automobili ostaju bez oznaka, jer su u ratu nosili tablice i znak jedinice, a ne krst ili zvezdu. FBX vozilo oznaku dobija samo nacrtanu na svojoj teksturi, i to kad mu je bok na teksturi poseban za levu i desnu stranu (Panther, Renault FT); ostala FBX vozila su bez oznaka (vlasnik).
- **Kapa kao zajednički dodatak.** Likovi koji nose istu kapu nose je kao dodatak, a ne kao deo svog modela ([partizanska kapa](../core3d/actor/derived/ww2/PartisanCap.js)); Radnikova kapa ostaje deo njegovog modela, jer mu tako sedi u svakom pokretu, ali izgled uzima sa spiska [Radničke kape](../core3d/actor/derived/ww2/WorkerCap.js) (`workerCaps`), koji važi i za katalog i za varijacije u igrama (vlasnik).
- **Sva lica pre ponavljanja.** Obavezno za svaki nivo, postojeći i nov: likovi istog modela nose redom sva lica koja model ima, pa tek onda neko lice dolazi ponovo (vlasnik); i tamo gde se biraju nasumično, lica se smenjuju redom. Novo lice modela, kad se doda u katalog, odmah se raspoređuje i u nivoe gde se taj model ponavlja; lice koje vlasnik nije odobrio ostaje samo u katalogu. Novo lice za model crta se kad ga vlasnik zatraži, ne zato što ga nivo traži.
- **Boja uniforme** je jedna, istorijska, ista kod svih vojnika i u svim armijama (vlasnik): dolazi iz [uniform_colors.py](../scripts/uniform_colors.py) i izgleda (`dressFighter`), a igra nijednom vojniku ne menja boju.
- **Broj crtanja** telefon najteže podnosi. Lik iz [makeCharacter](../core3d/actor/characters/makeCharacter.js) posle izgleda prolazi kroz [optimizeGeometry](../core3d/assets/optimizeGeometry.js), koji spaja trouglove istog neprozirnog materijala ([ugovor](ARHITEKTURA.md#učitavanje-i-resursi)). Model bez pokretnih delova dobija `mergeStill: true` ([mergeParts](../core3d/geometry/mergeParts.js)): deo sa više materijala seče se po materijalu, a delovi istog materijala crtaju se odjednom. Model čije se slike ponavljaju po površini (Sherman M4 lowpoly, 12 crtanja) ne ide u atlas, jer bi trouglove trebalo seći na granicama ponavljanja (vlasnik). Meri se sa `npm run mobile-check`.

### Avioni

Preuzeti modeli su u [aircraft](../assets/models/aircraft), po folder za avion sa README-om; posle izmene obnoviti [art katalog](KATALOG.md#art-katalog), a uvoz vodi [veština za uvoz](../.agents/skills/game-asset-import/SKILL.md).

- Smer nosa i veličina mere se u three.js, kako ih igra učitava: Blender je visinu B-25 izmerio bez diska elise. Bombarderi Ratweek-a su umanjeni na isti deo stvarnog raspona krila ([Liberator](../core3d/aircraft/derived/Liberator.js)); lovci su stvarne veličine.
- Elisa se okreće oko ose najbliže liniji leta ([prikaz](../core3d/actor/aircraft/WarplaneModel.js)), a svaka instanca samo svoju. Okreće se oko svog ishodišta kad je ono na osovini, i kad je ispred lopatica (vrh kapice); oko sredine temena lopatica samo kad je ishodište van osovine, jer neravna temena pomeraju sredinu par milimetara u stranu, pa kapica poskakuje (Bf 109 lowpoly 2, vlasnik). Po slici se okrene najviše šesnaestinu kruga: veći skok lopatice vidi kao tresenje van ose ili sporo okretanje unazad. Providne diskove umesto lopatica prikaz sakriva i vrti [elisu B-24](../assets/models/aircraft/consolidated-b-24-liberator/propeller.glb); kapice bez lopatica (B-17) ostaju, a lopatice se vrte na njima (`hubs`). Izdvajanje elise čuva sve trouglove i UV.
- Poglede odozgo aviona Visa crtaju [skripte iz istorijskih nacrta](../scripts/vis-aircraft/README.md), obojene kao maketa.

## Oštećenja

Oštećenje raste redom, u 2D i 3D, u igrama i katalogu: tragovi metaka i ogoljena boja → trajni dim pri težem oštećenju → vatra i uništenje → hladna olupina. Postoji vidljiva faza oštećenja bez dima, a svaka kasnija zadržava prethodne tragove. Zajednički 2D prag oštećene slike ([wreckView](../core/actor/wreckView.js)) je iznad praga dima, pa se oštećenje vidi pre dima. Prašina i dim samog udara nisu trajno dimljenje.

Minobacač nema gorivo koje bi održavalo vatru: oštećen i uništen zadržava nacrtane tragove, bez trajnog plamena. Uništenje bombom prikazuje prelomljenu cev, skršen dvonožac, oštećenu ploču i delove razbacane po tlu; položena cela cev nije uverljivo uništenje. `dead` dodaje blag prolazni dim koji se raziđe, a `wreck` prikazuje iste delove potpuno mirno, bez dima i plamena. Kratak efekat udara nije požar.

Prolazni dim bez goriva ([FadingSmoke](../core/actor/effects/FadingSmoke.js)) koristi boju i bleđenje zajedničkog 2D dima, a menja veličinu, gustinu, pravac i trajanje čestica:

- **Tok.** Izvor neko vreme ravnomerno ispušta čestice, pa prestaje, a dim se zatim polako gasi. Kad sav dim izađe odjednom, izgleda kao zbijen oblak.
- **Pravac.** Dim se diže naviše, sporije od dima iz vatre i uz malo zanošenje u stranu. Ne širi se na sve strane kao plamen.
- **Veličina i gustina.** Čestice su sitnije od dima iz vatre i dovoljno česte da se stapaju u trag. Retke krupne čestice izgledaju kao odvojeni krugovi, a prečeste kao gust, zbijen oblak.

Uništenje dodaje garež, ogoljen materijal i oštećenu siluetu na tragove prvog pogotka. Ispravno, pogođeno i uništeno stanje porede se bez čestica, iz istog ugla i pod istim svetlom ([faze u katalogu](KATALOG.md#obavezne-faze-unistenja)). Kopnena vozila u katalogu imaju `dead` za bitku i **Olupinu** za scenografiju, bez vatre i dima.

Oboren bočni avion zadržava oštećenu sliku i posle udara gori na tlu. Udar se proverava obrisom aviona, pre nego što centar stigne do tla. Olupina pri udaru kratko odskoči i prokliza prema preostaloj brzini, uz gubitak energije i trenje; tek po smirivanju ostaje na konačnom mestu, po potrebi blago uvučena u zemlju. To je reakcija tela u igri, ne pomeranje slike u katalogu; hladni `wreck` je miran. Avion odozgo pri pogotku dobija trajne slojeve oštećenja, ali ne zasvetli ceo; varnice na tački udara prikazuje igra, ne katalog.

## Pozadine i scene

- **Osnovna slika** nema zamrznute ljude, zastave, životinje, vozila, oblake, dim ni plamen; živi elementi su zasebni slojevi koji prate vreme scene i miruju u pauzi. Vetar vodi dim, plamen i granate u istom smeru. Voda ostaje mirna.
- **Čitljivost:** krupni oblici, miran prostor iza jedinica, istorijski primerena arhitektura, sezona i oprema (istorija u README-u foldera igre). Paleta, svetlo i gustina piksela prate uzor igre; loše uklapanje se ne krije rotacijama, sečenjem ili zamućenjem.
- **Metapodaci** čuvaju dimenzije, liniju tla i žarišta u izvornim pikselima; linija tla nije horizont. Pri promeni razmere slike jednako se prevode tlo, efekti i projektili. Pre zamene proveri šta igra računa iz dimenzija slike (npr. početak piste u Franji Kluzu, osa piste na Visu).
- **Predaja** ima izvor, prompt, poreklo, hashove, ponovljivu pripremu i pregled sa jedinicama u 1280×720 i 1024×768; nova kompozicija je zaseban fajl uporediv sa prihvaćenom. Prihvaćena pozadina ostaje PNG, a igra učitava WebP koji pravi [skripta](../scripts/webp-backgrounds.py).

### Uklapanje scene

- Pre nove grafike istraži datum, teren, rastinje i objekte, i odvoji potvrđeno od procene.
- Prvo složi jedan kadar u stvarnoj veličini igre — lik, prepreka, zgrada, teren — i utvrdi ugao, razmeru prema čoveku, ravan tla, detalj i svetlo. Tek onda dorađuj resurse: dobra pojedinačna slika ne dokazuje dobru scenu, a slike iz različitih uglova ne usklađuje sama paleta.
- Odvojene slike jedne igre dele pogled, paletu i svetlo; providne ivice proveri preko stvarne podloge.
- Promena arta ne menja usput sudare ni raspored igre.

### Završna dorada 3D scene

Uzor je početni kadar Drvara; paleta se prilagođava mestu i dobu dana.

- Kadar se slaže sa stvarne početne pozicije i visine pogleda: prvi plan (zid, saborac), orijentir u srednjem planu (ruševina sa zabatom) i otvoreno nebo gde se čita radnja. [Raspored Drvara](../scenes/drvar/scenery.js).
- Planove razdvajaju svetlo i boja u sceni: toplo usmereno svetlo blizu, hladnija izmaglica u daljini. Globalni filter poput sepije daje isti ton svemu, pa se ne koristi. [Svetlo Drvara](../scenes/drvar/Main.js).
- Rajlovac zadržava noćno nebo i hladnu izmaglicu, uz jaku, hladnu mesečinu koja osvetljava teren skoro kao dan. [Svetlo Rajlovca](../scenes/rajlovac/Main.js).
- Magla i domet pogleda postavljaju se zajedno kroz [vidljivost](../core3d/visibility.js): ista daljina skriva prizor i ograničava pogled boraca, pa niko ne puca iz magle; nebo ili pozadina dobijaju boju magle.
- Sve ruine su uništene i spaljene u ratu, pa nose garež (vlasnik).
- Karakteristične jugoslovenske kuće su [Oštećena prizemnica](../assets/models/building/ruins/single-floor-house/README.md) i [Porušena kamena kuća](../assets/models/building/ruins/readme.txt) (vlasnik).
- Odvojeni modeli dele razmeru materijala u metrima, da se tekstura nastavlja preko delova; nagorelo je tamnije. [Priprema kuće](../scripts/build-drvar-props.py).
- Tlo nije jedna ponovljena slika: prirodna trava se po nepravilnim mrljama pretapa u suvu travu i zemlju, u jednom crtanju, a slike tla se crtaju glatko i oštro pod kosim uglom (`LinearFilter`, `anisotropy`), vezane za metre. [Livada](../scenes/kraljevo/valley.js) · [Drum i kaldrma](../scenes/kraljevo/kraljevo.js)
- Crne konture (`toon`) ima samo Avatar; parametar `outline` u adresi (`on`, `soft`, `off`) služi za poređenje.
- Na kraju proveri kadar sa najviše terena i ponovljenih objekata; brzinu potvrđuje merenje u igri.

## UI ikonice

Igre uzimaju ikonice samo preko [icons.js](../core/io/icons.js), iz koordinata [atlasa](../assets/images/ui/pixel-icons.webp), koji ima samo ikonice koje neka igra prikazuje. Svaka je nacrtana u punoj rezoluciji, sa jasnom siluetom i podebljanom konturom; uvećan stari crtež nije prihvatljiv. Posle izmene pokreni [draw.py](../assets/images/sources/ui-icons/draw.py); nov atlas dobija novu adresu, pa ga pregledač ne uzima iz keša.

## Završetak posla

1. Pretragom resursa, klasa i konfiguracija nađi sve potrošače.
2. Poveži novi art u zajednički prikaz aktera, uz očuvane mere, oslonce i tačke pucnja; nivoi i katalog koriste isti resurs.
3. Omogući radnje u [katalogu](KATALOG.md#stavke-kataloga-i-varijante); poseban HTML/GIF nije zamena. **Posle crtanja svakog novog lica obavezno povezati stvarni izbor lica kroz postojeće mogućnosti kataloga i proveriti da je vidljiv, da učitava novu mapu i da vraća prethodno lice, uz iste uniforme i oznake.** To je Codex-ov deo registracije arta. Upisana putanja, uspešan HTTP odgovor i Blender pregled nisu dokaz da izbor radi u katalogu; dok to nije provereno, ne tvrditi da je povezivanje završeno. Za potrebnu proveru u pregledaču pratiti [dozvole](DOCS.md).
4. Novo vozilo ili avion dobija stvarne podatke u [STATISTIKE](STATISTIKE.md) i [modelStatistics](../data/modelStatistics.json) i izvedene vrednosti igre u [modelPerformance](../core/gameplay/modelPerformance.js), da se modeli razlikuju i u igri.
5. Proveri učitavanje, pokret, oba smera, pauzu, reset i završetak u katalogu i pogođenim nivoima, u granicama važeće dozvole za izvršne provere.
6. Izvor i metapodatke sačuvaj uz resurs; vlasniku javi šta je provereno, a šta čeka njegov pregled.

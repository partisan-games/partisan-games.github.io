# ART

Pravila izrade i veze do izvora. Otvoreni poslovi su u [PLAN-u](PLAN.md#art), provere u [TESTING](TESTING.md#art-verification-record), a tema i prihvaćeni izbori igara u [KONTEKST](KONTEKST.md).

## Imenovanje prema prepoznatoj uniformi

Prema nalogu vlasnika 2026-11-29, za naziv kataloškog izgleda dovoljna je jasna vizuelna sličnost sa odgovarajućom uniformom u [mapi](UNIFORME.md). U nazivima pešadijskih likova koristiti razumljiv naziv „nemačka pešadija” umesto „Heer” (vlasnik, 2026-11-29); SS, poljsku ili skakačku uniformu navesti kada ih crtež/model prepoznatljivo prikazuje. Naziv uniforme nije tvrdnja da je model istorijski prikaz određene jedinice u konkretnoj bici; bataljon, diviziju i precizan čin ne izvoditi iz naziva nivoa. Agentu u civilnom mantilu ne pripisivati Gestapo samo prema stereotipu. Primeri iz kataloga: strelac nemačke pešadije, mitraljezac u crnoj SS uniformi i SS oficir u šinjelu; mešoviti/stilizovani detalji i dalje mogu zahtevati kasniju doradu.

## Ograničenje lokalnog crtanja Codexa

**Pouka vlasnika, 2026-11-29:** Codex nema pouzdanu sposobnost samostalnog ručnog precrtavanja kvalitetnih likova, lica i prirodnih animacionih poza. Lokalna promena palete i programsko docrtavanje nemačkog automatičara nisu zadovoljili vlasnika i obe probe su poništene. Ako vlasnik ponovo pita za tu sposobnost, jasno reći ovo ograničenje; ne predstavljati tehničku obradu piksela kao umetničko precrtavanje niti nuditi isti postupak kao pouzdanu zamenu za generator ili crtača. Pouzdane tehničke sposobnosti ostaju priprema i pakovanje atlasa, providnost, merenje, povezivanje animacija i zaštita postojećih piksela.

## Bf 109 — zajednički 3D prikaz

[Bf 109 K-4](../assets/models/aircraft/messerschmitt-bf-109/README.md) sa 1.886 trouglova je lovac u Ratweeku, Franji Kluzu i oba kataloška prikaza (2026-11-28). Koristi sopstveni odvojeni propeler; raspon je 9,92 m prema projektnim merama. Izdvajanje propelera mora sačuvati sve trouglove i UV koordinate, a svaka instanca rotira samo svoj primerak.

## Renault FT — 3D tekstura

[Renault FT](../assets/models/tank/renault-ft/README.md) koristi tamnozeleni albedo i nacrtane detalje ploča oklopa, sa tamnim hodnim delom i pokretnim gusenicama. Crtež zakovica, šarki, proreza i habanja poravnat je sa četiri pogleda na postojeću mrežu, jer se izvorne UV oblasti preklapaju. Katalog i igre koriste zajednički opis tenka. [Izvor i priprema](../assets/models/tank/renault-ft/plates.json).

Kod [Renaulta FT](../core3d/actor/derived/RenaultTracks.js) tekstura obe gusenice prati pređeni put i smer vožnje, a pri okretanju u mestu jedna ide napred, druga nazad. Isti prikaz se koristi u igri i katalogu. [Hummel](../assets/images/sources/vehicles/hummel/drive-generation.json) ima mirnu pozu i četiri kadra u kojima se menja samo hodni deo.

## Metapodaci uniforme

Prepoznata postojeća uniforma dobija `uniform` uz atlas ili 3D opis/izgled, prema [ugovoru kataloga](KATALOG.md#uniforma-i-pripadnost). Tipovi se dele iz [zajedničkih podataka](../core/actor/uniforms.js), a nova odeća ili promenjena varijacija moraju sačuvati ili izričito promeniti taj zapis. Upisuju se prepoznata uniforma, vojska/rod, potvrđeni podaci i jasno označene procene; jedinica se obavezno proverava prema oznakama, izvornoj fotografiji, istorijskoj ličnosti ili dokumentovanoj ulozi u bici. Kontekstualnu pripadnost navesti uz mesto/period. Po nalogu vlasnika svakom nemačkom liku dodeliti jedinicu: kada nema potvrde, birati najbližu prema uniformi i ulozi, prvenstveno među jedinicama koje su ratovale u Jugoslaviji, a procenu evidentirati interno. U odeljku Info prikazuje se dodeljena jedinica bez napomena, perioda i ograda. Procena nije istorijska identifikacija i ne menja podatke originalne reference. Izvore čuvati interno; katalog nema polje „Uzor”. Mešovita partizanska i četnička odeća opisuje se kao takva, bez izmišljanja jedinstvenog standardnog kompleta. Za partizane je dovoljan opšti opis odeće; detaljni opisi uniforme po varijaciji prvenstveno su obavezni za regularne vojske, prema [pravilu Info opisa po frakciji](KATALOG.md#uniforma-i-pripadnost) (vlasnik, 2026-11-29).

## Pravila pripreme i ponovne upotrebe

**Novi 3D modeli dolaze od vlasnika, ne od Codexa (vlasnik, 2026-11-27).** Codex dorađuje postojeće modele i teksture. Kad modela nema, igra koristi najbližu zgradu ili predmet iz projekta, koju Codex po potrebi dorađuje (vlasnik, 2026-11-28).

<a id="precrtavanje-uniformi"></a>

**Obavezna referenca za nemački art (vlasnik, 2026-11-28).** Pre svakog novog crteža, precrtavanja, teksture, varijacije, posade ili palog nemačkog borca pročitaj [lokalnu bazu nemačkih uniformi](UNIFORME.md) i pregledaj odgovarajući stvarni vizuelni izvor. Utvrdi mesto, datum, organizaciju/rod, jedinicu ako je poznata i ulogu; zabeleži potvrđeno i rekonstrukciju uz poreklo arta. Ovo važi za 2D i 3D. Postojeći art i naknadne kolorizacije nisu dokaz istorijske boje ili oznaka.

Uniformu biraj kroz [slikovnu mapu i njena pravila](UNIFORME.md#pravila-mape): jedan unos po uniformi, sa više istorijskih i projektnih prikaza. Novo poreklo slike, jedinica ili čin sami ne stvaraju novu grupu; posebnosti se beleže uz sliku. Za običnog vojnika uzmi odgovarajući vojnički komplet, a oficirske i generalske krojeve, opremu i oznake ne preslikavaj. Za širu istorijsku proveru otvori [istraživačke beleške](references/ww2-yu/nemacke-uniforme/istrazivanje.md).

Pre nove pretrage nemačkih uniformi koristi [indeks online izvora po detaljima](references/ww2-yu/nemacke-uniforme/IZVORI.md). Korisnikove i nove konsultovane izvore čuvaj u registru sa ključnim rečima, ograničenjima i statusom lokalne kopije, uključujući odbačene uzore sa razlogom.

**Precrtavanje odeće i uniformi u 2D i 3D (vlasnik, 2026-11-27).** Kod partizana se odeća može menjati i kombinovati s istorijski primerenim zaplenjenim komadima različitih uniformi. Kod nemačke, italijanske i drugih regularnih vojski pri precrtavanju sačuvati propisanu osnovnu boju i šaru uniforme prema potvrđenom prikazu jedinice i perioda. Pixel art menja način crtanja, a propisana boja i šara ostaju iste.

**Jednobojna tkanina.** Držati jednu osnovnu boju i blage nijanse iste boje uz nabore i šavove. Široke fleke, pruge i jak kontrast na jednobojnoj odeći stvaraju utisak maskirne šare. U 3D prepustiti glavno senčenje svetlu scene. Pre predaje proveriti da se i pri uobičajenoj veličini prikaza svaki jednobojni komad čita kao jedna boja.

- Foldere resursa imenovati po sadržaju, bez sufiksa `-reserve`; status rezerve beležiti u opisu resursa (vlasnik, 2026-11-25).

- Koristiti postojeći odgovarajući resurs pre izrade duplikata. Istorijsko prihvatanje izvora ne znači da je crtež konačan: `game-ready`, novi atlas, povezivanje i prolaz testova nisu ocena kvaliteta.
- Izvorne sličice iz zbirke ideja ne unositi direktno u igru ni katalog: obraditi ih, precrtati u usvojenom stilu, animirati, pa povezati isti završni art svuda (ispravka vlasnika, 2026-11-25, vojnici i tenk iz The Germans Advance). Pakovanje originala u atlas, pomeranje isečaka i animiranje gusenica nisu precrtavanje. Pre povezivanja proveriti poreklo osnovnog crteža i sastavljenog aktera, uključujući posadu; proceduralni pokret je dozvoljen tek na odgovarajućem precrtanom artu.
- Za The Germans Advance precrtavanje mora zadržati stil, paletu i proporcije originalnih sličica; zamena drugim, realističnijim ilustrativnim stilom nije prihvaćena (ispravka vlasnika, 2026-11-25). Očuvanje stila ne znači očuvanje male rezolucije: precrtani i animirani likovi moraju imati dovoljno stvarno nacrtanih detalja za najveći planirani prikaz, uključujući krupne kadrove. Ne tražiti namerno grube, uvećane piksele niti svoditi nove crteže na malu rezoluciju originala pa ih ponovo uvećavati; izglađivanje ne nadoknađuje izgubljene detalje. Isti završni art koristi se u katalogu i sceni.
- Sadašnji crtački stil The Germans Advance vlasnik je izričito prihvatio kao sjajan (2026-11-25). Dalje precrtavanje poboljšava samo kvalitet i razlučivost unutar tog istog stila; ne menja izgled, paletu, proporcije ni karakter crteža. Odobrena dorada je tačno dvostruka rezolucija, uz vidljive piksele i stepenaste konture; četvorostruka razrada i glatke konture nalik SVG ilustraciji nisu tražene. Mere aktera u svetu i njihova prirodna veličina u katalogu ostaju iste.
- Merilo German Advance promo animacije je prirodno napredovanje manjih grupa različitih pešadinaca uz tenkove, sa smislenim kadriranjem i očuvanim kvalitetom crteža izbliza; mnoštvo jednakih kopija nije zamena za raznovrsnost (potvrda vlasnika, 2026-11-25). Prolaz tehničkih testova ne potvrđuje vizuelni kvalitet niti vlasnikovo prihvatanje.
- Crtati za stvarnu veličinu u igri: čitljiva silueta, uverljive proporcije, usklađena paleta i senčenje. Uvećana ilustracija koja se ne čita kao mali sprite nije upotrebljiva predaja. Proceduralni pokret je dovoljan kada jasno prikazuje radnju.
- Svaki precrtani tenk treba da ima vožnju sa vidljivim kretanjem gusenica. U katalogu omogućiti mirovanje i vožnju preko istog prikaza koji koristi igra. Proveriti da gusenice miruju kad tenk stoji, da prate smer vožnje i da se animacija ponavlja bez vidljivog skoka.
- Posadu proveriti na sastavljenom vozilu: odnos glave prema telu, čoveka prema vozilu i položaj iza oklopa moraju biti prirodni u svim kadrovima. Vlasnik je na [Sd.Kfz. 251](../assets/images/game-ready/vozila/sdkfz251-sprites.webp) ukazao na nesrazmernu glavu i vojnika; čitljivost nije opravdanje za karikaturalno uvećanje.
- Poboljšanje crteža ne podrazumeva promenu prihvaćenog stila. Odvojeni deo uporediti sa starim crtežom i u sklopu celog aktera; ne razvlačiti ga nezavisno po širini i visini samo da popuni zadati pravougaonik. Somuina cev pokazala je gubitak metalnog izgleda i promenu proporcija pri takvoj zameni.
- Pre izmene utvrditi identitet, pogled, smer, razmeru, sidrište, oslonac i dozvoljene promene. Prazne margine atlasa ne menjaju mere tela i sudara. Isti tip vozila u različitom pogledu nije automatski zamenljiv resurs.
- Sačuvati prihvaćene delove. Za ograničene pokrete proveriti piksele izvan dozvoljene maske; različit hash ne dokazuje dobru animaciju. Nova poza ne sme promeniti razmeru prethodnih kadrova. Razlomljene ćelije postojećeg atlasa nisu same po sebi greška.
- Pregledati stanja redom i proveriti šta igrač zaključuje iz završne poze. Na kući-bunkeru rupe od metaka ostaju vidljive u kasnijim fazama dok je isti zid još na mestu. Pogođeni komandir treba da padne preko kupole i ostane vidljiv van tenka, da se njegov pogodak jasno razlikuje od ulaska u kupolu.
- Kadrove novih i prepakovanih 2D atlasa ne pakovati neposredno jedan uz drugi: obavezno ostaviti najmanje četiri potpuno providna piksela oko svake ćelije, odnosno najmanje osam između crteža susednih kadrova (nalog vlasnika, 2026-11-25). Razmak opisati kroz `gutter` u mapiranju i uskladiti svako isecanje, uključujući kupole, pucanje i ugrađene olupine; dimenzije samog kadra, sidrišta i mere aktera ostaju iste. Proveriti providnost razmaka, očuvanost svih piksela kadra i prikaz pri uvećavanju: susedni rub može se pokazati kao neželjena crta, kao kod 2D tenkova. Detalji provere su u [TESTING](TESTING.md).
- Pregledati alfu i providne rubove na neprozirnoj podlozi. Slab generisani veo može pokvariti granice figure; ukloniti ga na izvoru, obnoviti reference i porediti vidljivu visinu i oslonac pre i tokom pogotka, umesto ispravljanja razmere u rendereru. Poze jednog klipa dele razmeru i registraciju, bez pojedinačnog sabijanja tela.
- Razdvojiti telo, pokretne delove i efekte. Metak/plamen izlazi iz stvarne cevi; bomba ostaje u šaci do otpuštanja. Ogledanje prati ceo sklop i njegove tačke događaja. Rov i teren nisu deo figure; krupan kadar nije celo telo.
- Stvarni propeler menja projekciju oko osovine, ne okreće se kao ploča u ravni slike. Generisano preokrenuta olupina ne sme ponovo dobiti istu rotaciju u igri. Završni kadar pada ostaje prema ugovoru aktera.
- Delovi koje sprite crta uz telo, poput mitraljesca u prozoru kuće-bunkera, dobijaju veličinu u metrima preko projekcije. Razmera se razlikuje između prikaza, pa deo zadat u pikselima ispada pogrešne veličine i na pogrešnom mestu (2026-11-26).
- Konačni vojni art čuvati po vrsti opreme u [game-ready](../assets/images/game-ready/). Izvor, stvarni prompt, poreklo, hashovi i ponovljiva priprema ostaju uz resurs; tok pokušaja i duplirani opisi rada ne pripadaju ovoj dokumentaciji.

<a id="stil-aerodromske-posade"></a>
**Stil:** ceo projekat koristi jedan stil, realističan piksel art; nivo ne dobija zaseban stil (vlasnik, 2026-11-23). Za pešadiju to znači ozbiljna odrasla lica i uverljive proporcije. Korekcija karikaturalnosti nije nalog za fotorealizam.

Za precrtavanje 2D pešadije stilski uzor je [izvorni crtež u `assets/images/armies`](../assets/images/armies/). Pre crtanja izaberi figure iste perspektive. U katalogu na 1:1 uporedi obris, paletu, grupisanje senki i jačinu detalja uz izvorni crtež. [Bočni partizani](../assets/images/armies/partizani/vojnici/) daju primer prigušenih zemljanih tonova, selektivne tamne konture i jasno odvojenih površina svetla i senke.

**Identitet i doslednost 2D vojnika.** Precrtani zaseban lik zadržava sopstveno lice, opremu i siluetu kroz mirovanje, kretanje, napad, pogodak i pad. Stilska referenca drugog vojnika vodi konturu, paletu i senčenje. Pre povezivanja uporedi oba lika pri istoj meri i proveri da se jasno razlikuju. Promenu uniforme regularne vojske zasnuj na istorijskom uzoru i vlasnikovom zahtevu. Za sve radnje jednog lika pripremi zajedničke proporcije i registraciju, uključujući postojeće dopunske atlase punjenja i pada.

Vlasnik je 2026-11-28 prihvatio dosadašnje dorade 2D vojnika zaključno sa automatarom iz Otpisanih. Stilski uzor za nastavak je ceo skup prihvaćenih likova.

**Stabilno mirovanje i prirodan korak.** Tokom `idle` uporedi položaj čizama, vrha glave, ramena i oružja kroz ceo ciklus. Razlike u nacrtanoj visini i položaju stopala između kadrova stvaraju trešenje. Sačuvaj blag pokret disanja uz stabilan oslonac. Jedan registrovan kadar sa diskretnim proceduralnim disanjem može poslužiti za prihvaćeni art. Proveri da se pri prelasku u drugu radnju vrati njena razmera. Hod prati pređeni put i smer kretanja na ekranu, uz smenjivanje oslonca nogu i stabilno oružje.

<a id="razmera"></a>
**Razmera (vlasnik, 2026-11-23 i 2026-11-28).** Telo ima mere u metrima. Prikaz 1:1 za sve 2D vojnike u [katalogu](../catalog/scales.js) koristi 100 px/m, pa stojeća figura od 1,8 m zauzima 180 px. Čučanj, figura iza zaklona i pogled odozgo zadržavaju projektovane proporcije. Visinu merimo po vidljivoj figuri bez praznih margina. Osnovne projekcije priča ostaju 40 px/m za profil i pogled odozgo i 100 px/m spreda.

**Ponovna upotreba 2D aktera (vlasnik, 2026-11-28).** Aktera projektujemo prema pogledu i podržanom rasponu veličina na ekranu. Nivoi biraju odgovarajući prikaz zajedničkog aktera. Pre animiranja proveri probnu pozu na najmanjoj i najvećoj podržanoj veličini. Paleta, proporcije i način senčenja ostaju dosledni, a količina detalja i debljina konture prilagođavaju se čitljivosti u tom rasponu.

Razmera prikaza određuje koliko piksela figura zauzima na ekranu. Igre i katalog podrazumevano dele jedan atlas sa dovoljno detalja za najveći uobičajeni prikaz i čitljivom siluetom pri najmanjem. Igra ga crta u svojoj razmeri. Ako provera pokaže gubitak čitljivosti pri maloj veličini, isti akter može dobiti pojednostavljen prikaz za taj raspon. Svi prikazi koriste zajedničku logiku, stanja i događaje animacije. Manji izvoz zbog učitavanja ili memorije uvoditi prema merenju. Kataloški prikaz na 180 px dopuni proverom podržanih veličina. [Pilot i koraci](PLAN.md#ar-p20).

Ujednačavanje kataloške mere zahteva i proveru raspoloživih nacrtanih detalja. Izmeri vidljivu figuru u izvornom kadru i koliko se uvećava na ekranu. U popisu dorade prvo navedi sitne figure kojima nedostaju osnovne radnje primerene ulozi, zatim nepotpune figure dovoljne rezolucije i sitne figure s potpunim pokretima. Proveri povezani klip, reakciju na pogodak i završni kadar pada, jer samo ime stanja ne potvrđuje pokrivenost. Zastavniku pripada nošenje zastave, a nenaoružanoj posadi rad.

**Ekonomična priprema.** Pre generisanja popiši potrebne poze i postojeće potrošače. Povezane poze istog lika generiši zajedno kada ostaje dovoljno detalja po figuri. Broj ćelija prilagodi izlaznoj rezoluciji alata. Sačuvaj prompt, izvore i ponovljivu pripremu, pa koriguj registraciju i pakovanje lokalnom skriptom. Između generacija ponavljaj samo problematičan crtež ili skup poza. Meri prenos i dekodirane dimenzije atlasa i uklanjaj suvišne prazne ćelije gde postojeći opis klipova to podržava.

Partizanski strelac u trku koristi [zajednički atlas](../assets/images/game-ready/vojnici/partisan-runner-sprites.webp) sa 24 poze i stojećom figurom od 180 px. Katalog i igre dele crtež i trajanja klipova. [Izvori i priprema](../assets/images/sources/partizani/partisan-runner/generation.json).

Nemački strelac iz Franje Kluza koristi [jedan atlas](../assets/images/game-ready/vojnici/nemacki-strelac-sprites.webp) sa 36 poza, uključujući punjenje, pogodak i paljbu nagore. Mirovanje i paljba dele red; punjenje i pogodak imaju svoje redove. [Izvori i priprema](../assets/images/sources/nemci/franjo-kluz-strelac/generation.json).

[Padobranac iz Drvara](../pages/catalog.html#vojnici/nemacki-padobranac) zadržava [postojeći crtež u letu](../assets/images/game-ready/vojnici/drvar-padobranac.webp) i istu osobu kroz [atlas doskoka](../assets/images/game-ready/vojnici/drvar-padobranac-doskok.webp). Od osam sačuvanih poza koriste se četiri za kratak dodir tla i završni **čučanj spreda sa spuštenom glavom; šlem potpuno zaklanja lice**. Katalog zadržava tog istog čoveka na tlu i kada platno nestane; drugi vojnik se ne stvara. Četiri zasebne poze čuvaju mrtvo završno stanje, bez zdravog oporavka posle smrtnog pogotka. [Istraživanje doskoka](../assets/images/sources/efekti/padobran-sleganje/doskok-istrazivanje.md), [izvori i priprema poza](../assets/images/sources/nemci/padobranac-doskok/generation.json). Doskok koristi samo kolone 0, 1, 6 i 7 (70/90/100/140 ms), bez koluta i ponovnog ustajanja; završni čučanj ostaje. Završni oslonac kupole je na visini stopala; bočni pomak prati horizontalni pravac kamere, tako da ne klizi naniže u projekciji pri okretanju pregleda.

Stanje `collapse` traje 1,6 s; [četiri faze kupole](../assets/images/game-ready/efekti/padobran-sleganje.webp) sležu se odvojeno, platno ostaje 0,8 s i bledi 0,6 s. U Drvaru se živi lik prenosi na postojeći 3D model tek posle dovršenog doskoka; 2D telo se tada skriva, a kupola dovršava nezavisno. [Prelaz](../scenes/drvar/landing.js) čuva rane, dok [ParachutistSprite](../core3d/actor/soldiers/ParachutistSprite.js) drži odvojene satove kupole i eventualnog smrtnog pada. [Poreklo kupole](../assets/images/sources/efekti/padobran-sleganje/generation.json).

[Bombaš](../pages/catalog.html#vojnici/bombas) u igri i katalogu koristi [doradu prepoznatljivog originala](../assets/images/game-ready/vojnici/bombas-original-dorada.webp), prema prihvaćenoj probnoj pozi: jednostavan ravan crtež, siva otvorena bluza/crni središnji deo, dve sive trake, maslinaste pantalone i crne čizme. [Bombaš 2](../pages/catalog.html#vojnici/bombas-2) zadržava svoj odvojen [detaljniji atlas](../assets/images/game-ready/vojnici/bombas-2-sprites.webp). Oba imaju figuru 180 px i 24 poze u ćelijama 256 × 256 sa razmakom 4 px; dele logiku i trenutak otpuštanja, sa izmerenom šakom. Dorada originala koristi cele nacrtane idle poze u mirnom ciklusu od 2,8 s i istu početnu/završnu spremnu pozu bacanja. Pri stabilizovanju mirovanja ne prelepljivati horizontalne trake preko ruku ili oružja: takav rez je prelomio bombaševu pušku i ruke. Bombaš 2 zadržava svoj atlas i dotadašnji ritam. [Izvori dorade i priprema](../assets/images/sources/partizani/bombas-original-animacije/generation.json), [izvori Bombaša 2](../assets/images/sources/partizani/bombas-standard/generation.json), mere u [grenadierArt](../core/actor/soldiers/grenadierArt.js). Stari [osnovni](../assets/images/game-ready/vojnici/bombas-sprites.webp) i [bacački atlas](../assets/images/game-ready/vojnici/bombas-throw-right-sprites.webp) ostaju netaknuti kao izvori; mali leteći projektil i dalje koristi sačuvani isečak stare bombe.

Posade topa zadržavaju prihvaćene osnovne crteže i koriste dopunske atlase [partizanskog](../assets/images/game-ready/artiljerija/partizanska-posada-reakcije.webp) i [italijanskog poslužioca](../assets/images/game-ready/artiljerija/italijanska-posada-reakcije.webp) za pogodak i pad. Svaki ima osam poza u ćelijama 512 × 336 sa razmakom 4 px, registrovanih prema vidljivoj figuri i osloncu izvornog crteža; ista mapa služi igri i katalogu. [Izvori, promptovi i ponovljiva priprema](../assets/images/sources/artiljerija/ustanak-posade/generation.json), mere u [actionArt](../core/actor/actionArt.js).

Partizanska i italijanska posada minobacača u katalogu i Ustanku dele [jedan atlas od 18 poza](../assets/images/game-ready/artiljerija/minobacac/posada-sprites.webp). Obe figure u mirovanju imaju 180 px. Svaka varijanta čuva istu uniformu od mirovanja do završne poze pada. [Izvori i priprema](../assets/images/sources/artiljerija/minobacac/generation.json).

### Uklapanje cele scene — pouke pokušaja Bunkera

- Pre nove grafike istražiti datum, teren, rastinje i objekte; potvrđeno odvojiti od procene. Za Bunker koristiti [istraživanje Krupnja](ISTORIJA.md#krupanj-1941--polazište-za-igru-bunker).
- Prvo složiti jedan zajednički kadar u stvarnoj veličini igre: lik, mina, zgrada i teren. Utvrditi jedinstven ugao gledanja, razmeru prema čoveku, ravan tla, stil detalja i osvetljenje; tek potom dorađivati zasebne resurse. Dobra pojedinačna slika ne dokazuje dobru scenu.
- Bočni lik, mina odozgo, frontalna zgrada i kosa pozadina ne postaju usklađeni samom paletom i senkama. Proveriti veličinu mine prema stopalu, vrata i spratova prema čoveku, dodir sa tlom i zaklanjanje; pozadina ne sme nadjačati aktere.
- Promena arta nije razlog za usputno menjanje sudara, broja prepreka ili rasporeda igre. Sačuvana bolnica je studija za buduće uklapanje, nije prihvaćena kao konačan art i nije povezana sa igrom; odbačeni teren i mine ne čuvaju se kao alternative.

### 2D scenografija i pali borci

- Vojnici u stanju `dead` mogu se koristiti kao scenografija mrtvih tela, odnosno palih boraca (vlasnik, 2026-11-28): njihov završni kadar pada već je nacrtan i usklađen sa živim vojnikom, pa nije potreban poseban crtež.
- Isto važi za vozila: njihovo stanje olupine može se koristiti kao scenografija uništenih vozila (vlasnik, 2026-11-28).
- Pali borac ima opuštenu vilicu i šake. Pad treba da se vidi po osloncu tela i asimetričnom položaju udova. Borac ubijen metkom mora imati vidljive tragove pogotka i krvi na odeći, koji ostaju u završnom kadru i kad prođu kratki efekti (vlasnik, 2026-11-28). Krv prati isto mesto ranjavanja kroz poze pada i ostaje čitljiva u veličini igre. Dodati primereno blato i po potrebi malo krvi ispod tela. Izbegavati pozu sna i prenaglašen grč lica.
- Pre izvoza proveriti gde su lice, grudi i leđa i ispratiti svaki vidljivi ud od ramena do šake ili od kuka do čizme. Ako je ud iza tela, nacrtati samo deo koji se zaista vidi. Pregledati uvećan crtež zbog anatomije i isti kadar u veličini igre zbog čitljivosti. Zadržati mali izbor poza jasnih silueta. [Pali borci u katalogu](../pages/catalog.html#scenografija/partisan-fallen-prone).
- Kada igra koristi odvojene slike, uskladiti im pogled, paletu i svetlo pri zajedničkom prikazu. Na Visu se providne ivice ostrva i baze proveravaju preko istog mora. Pre zamene resursa proveriti šta igra računa iz dimenzija slike i oslonca. U Franji Kluzu širina zgrade određuje početak piste, a na Visu osa nacrtane piste mora pratiti putanju sletanja. [Pista u Franji Kluzu](../scenes/franjo-kluz/Airfield.js) i [sletanje na Vis](../scenes/vis/Baza.js).

### Završna dorada 3D scene — primer Drvara

Postupak je vlasnik projekta prihvatio na početnom kadru iz crkvenog dvorišta u Drvaru (2026-11-26). Za druge 3D scene primeniti isti princip kompozicije, a paletu prilagoditi mestu i dobu dana.

- Kadar složiti sa stvarne početne pozicije i visine pogleda igrača. U Drvaru je početna pozicija povučena malo od istočnog zida, pa su mitraljezac i zid u prvom planu, porušena kuća sa prepoznatljivim zabatom je orijentir u srednjem planu, a iznad nje ostaje otvoreno nebo na kome se čitaju padobranci. Jablanica je referenca za raspored planova i jasan arhitektonski orijentir. [Početni pogled i raspored ruševina](../scenes/drvar/scenery.js).
- Razdvojiti planove svetlom i bojom u samoj sceni. U Drvaru toplo usmereno jutarnje svetlo i senke izdvajaju obližnje zidove, a hladnija izmaglica i postepen prelaz boje neba daju dubinu brdima. Globalna sepija je uklonjena jer je davala isti ton svim planovima i interfejsu. [Osvetljenje i nebo](../scenes/drvar/Main.js).
- Povezati odvojene modele istom razmerom materijala u metrima. Na dvorišnom zidu i ruševini Drvara kamen se ponavlja na 2,5 m, a ista tekstura se nastavlja preko pročelja, prozorskih parapeta i zabata. Nagoreli delovi dobijaju tamniji ton kamena. [Priprema modela kuće](../scripts/build-drvar-props.py).
- Posle završne dorade proveriti kadar sa najviše vidljivog terena i ponovljenih objekata tokom igre. Na Ratweeku su smanjena tekstura i grupisano drveće rasteretili prikaz, a čitljivost njiva i puteva proverena je iz ugla kamere u letu. Statičan kadar služi za poređenje izgleda, a učinak na brzinu potvrđuje merenje u igri.
- Crveni krst i Kraljevo koriste tanje i blaže konture radi čitljivosti figura i vozila. Ratweek se oslanja na svetlo, paletu i izmaglicu za odvajanje prvog plana od daljine. Za poređenje istog kadra parametar `outline` u adresi prima `on`, `soft` ili `off`.

## Drvar — crkva

[3D Ju 52](../assets/models/aircraft/ju52/README.md) koristi isti prikaz u Drvaru i katalogu: mirovanje, let i obaranje, sa tri rotirajuća propelera i dimom pri oštećenju. Optimizacija spaja jednake materijale i neprozirne nepokretne delove: 66 → 5 materijala i 66 → 12 primitiva, uz očuvanih 9.061 trougao, ugrađene teksture i odvojene propelere. Poreklo i nepotvrđena prava ponovne upotrebe čuvaju se uz izvorni model.

[Crkva](../assets/models/building/drvar-church/README.md) je oblikovana prema fotografiji koju je vlasnik zadao: kamena fasada, dvovodni krov, četvrtast zvonik sa piramidalnim četvorovodnim krovom, lučni prozori i ulaz. Visina od 11 m je procena, ne istorijska mera. Isti model je u sredini dvorišta Drvara i u katalogu pod Ambijent / Drvar; izvor, ponovljiva izrada i offline prikaz čuvaju se uz model.

[Padobranac](../assets/images/game-ready/vojnici/drvar-padobranac.webp) je prihvaćen 26. 11. 2026. Isti kadar koriste Drvar i katalog aktera. Figura pod kupolom meri 180 px pri razmeri 100 px/m, odnosno 1,8 m u igri. [Izvor i priprema](../assets/images/sources/nemci/padobranci/generation.json).

<a id="crveni-krst-priprema-3d-ambijenta"></a>
## Crveni krst — priprema 3D ambijenta

[Ilija](../pages/catalog.html#drugi-svetski-rat-3d/logoras-ilija), [Petar](../pages/catalog.html#drugi-svetski-rat-3d/logoras-petar) i [Jovan](../pages/catalog.html#drugi-svetski-rat-3d/logoras-jovan) imaju zasebna lica i civilnu odeću na zajedničkom FBX-u. Ilija je niži i širi, u smeđoj vuni, prosede brade. Petar je visok i uži, u tamnoplavoj bluzi, sa tankim brkovima. Jovan nosi svetliju košulju i kapu, sa kestenjastom kosom i obrijanim licem. Razlike u širini i visini koristi ceo akter, uz isti kostur i pokrete. [UV izvori, promptovi i priprema](../assets/images/sources/prisoners-pixel-art/source.json).

[Preuzeti džakovi sa peskom](../assets/models/props/sandbags/README.md) čuvaju dostavljenu teksturu i 2.324 trougla; zid je visok procenjenih 1,1 m. Isti prikaz je u katalogu pod Scenografija → Zakloni , kao dva puna zaklona uz bočne strane dvorišta Crvenog krsta i kao zid preko ulaza u crkveno dvorište u Drvaru. Sredina dvorišta i izlaz ostaju prohodni; raspored nije istorijska rekonstrukcija.

Osnova su [istorijsko istraživanje](ISTORIJA.md#crveni-krst-12-februar-1942), [tri pregledane reference](references/ww2-yu/crveni-krst/README.md) i [dogovor da lavirint ostane kroz smislene prolaze i dvorišta](KONTEKST.md#escape-concentration-camp). Prvi [originalni paket](../assets/models/building/crveni-krst/README.md) ima sedam GLB modela i deljeni atlas, dostupne [u katalogu](../pages/catalog.html#scenografija-3d/sklop) i povezane [u nivou](../index.html#crveni-krst). Sačuvani su generisana studija i dva mala offline prikaza stvarne geometrije, uključujući visinu očiju; prikazi nisu screenshot nivoa niti potvrđen tlocrt. Žica i puni zaklon jasno se razlikuju, jer imaju različita pravila za pogled i metke; arhitektura i paleta ostaju zasnovane na ovom logoru.

| Predmet pripreme | Specifikacija za narednu izradu |
|---|---|
| Glavni objekat | Originalan jednostavan model dugog zidanog magacina, prema referentnoj silueti; fasada sa ponovljivim prozorima i vratima, krov, dimnjaci. Meriti prema postojećem čoveku od 1,78 m; predložene metre beležiti kao procenu, ne istorijsku meru. Ne praviti niz generičkih drvenih baraka. |
| Ograda i kapija | Pravi i ugaoni modularni segment, završni stub i dvokrilna kapija. Prvi paket koristi jeftinu geometriju niti i bodlji umesto planiranih alpha ravni: praznine ostaju stvarne i za raycast. Proveriti čitljivost i treperenje sa nekoliko metara u stvarnom rendereru; tačke spajanja su dokumentovane uz modele. |
| Kula i reflektor | Originalan model prema drvenoj silueti reference; svetiljka odvojena radi usmeravanja. Broj i istorijske granice pratiti iz istraživanja; obilazak svetlosnim snopom je predlog efekta, ne potvrđena radnja straže. |
| Materijali | Zajednička paleta prigušenog maltera, starog drveta, metala i krova. [Atlas](../assets/models/building/crveni-krst/materials.png) je nastao ugrađenim `image_gen`; izvorna slika 1254² zadržana je bez vizuelnih izmena, umesto početnog predloga 1024². Žica deli postojeće materijale. |
| Teren i svetlo | [Izvorni postupak](../scenes/crveni-krst/campTerrain.js) slika gaženi sneg prema otvorenim prolazima svakog rasporeda. Podnožja magacina i kula i trag oko izlaza izdvajaju postojeće orijentire. Udaljeni krovovi i nizak obod su naslikani u panorami sa bojom usklađenom s maglom. Osvetljenje reflektora prati postojeći sistem opažanja straže. |

Pre izvoza proveriti perspektivu, visinu vrata prema čoveku, zajedničku gustinu detalja, dodir sa tlom i čitljivost žice na snegu. Modeli u metrima, oslonac na Y=0, položaji priključaka dokumentovani; geometrija i materijali se dele među segmentima. Za statične sklopove koristiti GLB bez nepotrebnih kostiju i skrivenih delova. Nove teksture i modele praviti originalno, sa promptom/postupkom, licencom, dimenzijama i hashovima; arhivske slike nisu runtime teksture.

Postojeća [kula](../core3d/actor/buildings/buildingModels.js) nije izabrana za ovaj nivo: izgled još nije upoređen, a [priložena licenca](../assets/models/building/tower/ww2/License.txt) navodi samo ličnu/studentsku upotrebu bez plaćenog članstva. Postojeće kućice nisu dokaz istorijske sličnosti. Priprema ne menja prihvaćene aktere ili zajednički generator lavirinta.

## Uslovi završetka zadataka

<a id="obavezna-integracija"></a>
### Obavezan korak svake dopune: kod, katalog i svi nivoi

1. Pretragom resursa, klase i konfiguracija pronaći sve potrošače.
2. Povezati novi art u zajedničkom prikazu ili mapiranju aktera, uz očuvanje mera, oslonaca i tačaka pucnja. Nivoi i katalog koriste isti resurs.
3. Omogućiti relevantne radnje u [katalogu aktera](KATALOG.md#stavke-kataloga-i-varijante); poseban HTML/GIF nije zamena za priču i upotrebu u igri.
4. Novo vozilo ili avion dobija stvarne podatke i svoje vrednosti igre (vlasnik, 2026-11-26). Masa, najveća brzina i naoružanje idu u [STATISTIKE](STATISTIKE.md) i [modelStatistics](../core/gameplay/modelStatistics.js), a katalog ih ispisuje. Brzina, izdržljivost, vatrena moć i bombe, izvedeni iz tih podataka, idu u [modelPerformance](../core/gameplay/modelPerformance.js). Tako se modeli razlikuju i u igri, kao avioni u Visu i bombarderi u Ratweek-u, a ne samo izgledom.
5. Proveriti učitavanje, prelaze, pokret, završetak, oba smera, pauzu i reset u katalogu i pogođenim nivoima. Skrolovanje ne pokreće animaciju vožnje mirnog vozila. Izvršne provere prate važeću dozvolu.
6. Sačuvati izvor i metapodatke, obnoviti indeks i zabeležiti stvarne dokaze u TESTING. Stavku zatvoriti kada je dogovorena celina gotova; vlasnikov pregled i izričito odložene provere navode se odvojeno.

## Resursi i zajednički potrošači

Kadar, trajanje, sidrište, tačke događaja i putanje završnih slika čitaju se iz metapodataka ispod. Trenutna stanja i upotreba pripadaju kodu i [katalogu](../pages/catalog.html); ovde se ne prepisuju opisi gotovih animacija.

### Pešadija i posade

**Partizani su frakcija igrača (vlasnik, 2026-11-29).** Njima ne dopunjavati frontalni borbeni prikaz: dovoljan je bočni. U katalogu su direktno u frakciji „Partizani”, bez podnaslova „Bočno”. Dopuna drugog borbenog pogleda odnosi se na neprijatelje — Nemce, Italijane i četnike.

**Odbijena generacija (vlasnik, 2026-11-29).** Zabeležiti konkretan pokušaj i preći na sledećeg lika iz reda. Ne prekidati ceo art prolaz zbog jednog odbijanja, ne menjati postojeći prihvaćeni art i ne predstavljati nedobijenu sliku kao završen posao. Poštovati ograničenja generatora; ne prikrivati odbijeni sadržaj.

[SS strelac — pokušaj 3D pixel-art tekstura](../assets/images/sources/nemci/ss-soldier-pixel-art/generation-attempts.json), 2026-11-29: precrtavanje šest postojećih UV mapa (šlem, šinjel, pantalone, lice, oči i platnena oprema) odbijeno je u izlaznoj proveri, `other` / `abuse`; konkretan razlog nije naveden. Model ima 11.266 trouglova i 23 izvorne grupe za crtanje. Nova tekstura niti varijacija nisu dobijene; originalni model i katalog nisu promenjeni.

Neutralni pokušaji 2026-11-29: [mitraljezac iz Franjo Kluz](../assets/images/sources/nemci/franjo-kluz-front/neutral-generation-attempt.json) i [ulični strelac](../assets/images/sources/nemci/street-rifleman-side/neutral-generation-attempt.json) odbijeni su i za samo četiri mirne stojeće poze, bez nišanjenja, pucanja, povreda, krvi ili smrti. Alat je prijavio izlaznu kategoriju `other` i `abuse`, bez konkretnog spornog detalja; iz toga se ne može zaključiti šta je uzrok odbijanja. Za `advance-strelac` ranije je već odbijen [neutralni zahtev](../assets/images/sources/nemci/advance-front/generation-attempts.json), pa nije ponovljen. Novi prikazi nisu dobijeni ni povezani; postojeći art ostaje očuvan.

[Pešadijski mitraljezac — oba borbena pogleda](../pages/catalog.html#vojnici/nemac-u-rovu/bocno) ima zaseban [bočni atlas](../assets/images/game-ready/vojnici/nemac-u-rovu-bocno.webp) od 16 poza (mirovanje, pucanje, pogodak, pad), ćelije 288 × 224 sa razmakom 4 px i figuru od 180 px. Izvorni frontalni atlas ostaje neizmenjen; oba pogleda u katalogu koriste isti postojeći hod i isto telo, bez dupliranja lika. [Izvor, prompt i mere](../assets/images/sources/nemci/trench-rifleman-side/generation.json) · [Priprema](../assets/images/sources/nemci/trench-rifleman-side/prepare.py). Vizuelni pregled vlasnika sledi.

[Stražar u šinjelu — oba borbena pogleda](../pages/catalog.html#vojnici/otpisani-strazar/bocno) ima novi [bočni atlas](../assets/images/game-ready/vojnici/otpisani-strazar-bocno.webp) sa 16 poza (mirovanje, pucanje, pogodak, pad), ćelijom 288 × 224, razmakom 4 px i figurom od 180 px. Izvorni frontalni atlas ostaje neizmenjen; oba pogleda koriste isti postojeći hod, jedinicu i isti ritam puške. [Izvor, prompt i mere](../assets/images/sources/nemci/street-sentry-side/generation.json) · [Priprema](../assets/images/sources/nemci/street-sentry-side/prepare.py). Vizuelni pregled vlasnika sledi.

[Lovački mitraljezac — oba borbena pogleda](../pages/catalog.html#vojnici/otpisani-automatar/bocno) dobija zaseban [bočni atlas](../assets/images/game-ready/vojnici/otpisani-automatar-bocno.webp) od 16 poza, ćelije 320 × 272 sa razmakom 4 px i figurom od 231 px kao frontalni atlas. Postojeći frontalni pikseli i hod ostaju neizmenjeni; oba pogleda u katalogu koriste isti hod i rafal od 2 s, sa stvarnim hicima na 0,1 s i jednim snimkom za pet hitaca. Blago mirovanje koristi dve poze bez većeg pomeranja glave. [Izvor, prompt i mere](../assets/images/sources/nemci/street-submachine-side/generation.json) · [Priprema](../assets/images/sources/nemci/street-submachine-side/prepare.py). Vizuelni pregled vlasnika sledi.

[Lovački mitraljezac (oprtač) — oba borbena pogleda](../pages/catalog.html#vojnici/otpisani-mitraljezac/bocno) ima novi [bočni atlas](../assets/images/game-ready/vojnici/otpisani-mitraljezac-bocno.webp) od 16 klečećih poza, ćelije 320 × 256, razmak 4 px. Klek je nacrtan na 200 px uz stojeću referencu od 285 px kao u izvornom frontalnom atlasu, pa u katalogu ostaje niži od stojećeg vojnika. Oba pogleda dele postojeći hod i rafal od 2 s; izvorni frontalni pikseli ostaju neizmenjeni. Duge poze pada imaju zasebno izmerene granice odsecanja. [Izvor, prompt i mere](../assets/images/sources/nemci/street-covered-gunner-side/generation.json) · [Priprema](../assets/images/sources/nemci/street-covered-gunner-side/prepare.py). Vizuelni pregled vlasnika sledi.

[Mitraljezac iz The Germans Advance — oba borbena pogleda](../pages/catalog.html#vojnici/advance-mitraljezac/spreda) dobija [frontalni atlas](../assets/images/game-ready/vojnici/advance-gunner-spreda.webp) sa 16 poza, ćelijom 288 × 224, razmakom 4 px i figurom od 180 px. Oba pogleda dele postojeći niz od dvanaest koraka; prvobitni link i dalje otvara bočni prikaz. Bočni pikseli, klipovi paljbe i ritam stvarnog mitraljeza ostaju očuvani. [Izvor, prompt i mere](../assets/images/sources/nemci/advance-gunner-front/generation.json) · [Priprema](../assets/images/sources/nemci/advance-gunner-front/prepare.py). Vizuelni pregled vlasnika sledi.

[Strelac sa rancem — oba borbena pogleda](../pages/catalog.html#vojnici/advance-strelac-ranac/spreda) dobija [frontalni atlas](../assets/images/game-ready/vojnici/advance-backpack-spreda.webp) sa 16 poza, ćelijom 288 × 224, razmakom 4 px i figurom od 180 px. Ranac i sivo smotano ćebe ostaju na liku kroz pogodak i pad. Oba pogleda dele postojećih dvanaest koraka; prvobitni link ostaje bočni. Mirovanje koristi cele mirnije poze 0 i 1, bez rezanja delova tela ili puške. [Izvor, prompt i mere](../assets/images/sources/nemci/advance-backpack-front/generation.json) · [Priprema](../assets/images/sources/nemci/advance-backpack-front/prepare.py). Vizuelni pregled vlasnika sledi.

[Podoficir — oba pogleda](../pages/catalog.html#vojnici/advance-podoficir/spreda) dobija [frontalni atlas](../assets/images/game-ready/vojnici/advance-officer-spreda.webp) od 16 poza, ćelije 288 × 224, razmaka 4 px i figure od 179 px. Komandovanje rukom (`work`) zamenjuje pucanje koje ovom akteru ne pripada. Oba pogleda dele prvobitnih dvanaest koraka; stari link i dalje otvara bočni prikaz. [Izvor, prompt i mere](../assets/images/sources/nemci/advance-officer-front/generation.json) · [Priprema](../assets/images/sources/nemci/advance-officer-front/prepare.py). Vizuelni pregled vlasnika sledi.

[Padobranski mitraljezac (brkovi) — oba pogleda](../pages/catalog.html#vojnici/nemacki-vojnik-spreda/bocno) dobija [bočni atlas](../assets/images/game-ready/vojnici/nemacki-vojnik-bocno.webp) od 16 poza, ćelije 288 × 224, razmaka 4 px i figure od 180 px. Ostaje jedan isti brkati strelac, sa postojećim frontalnim atlasom, zajedničkim hodom i prikazom ravne figure u 3D prostoru. Novi borbeni pogled zasebno određuje isečak glave i puške iznad zaklona i položaj bljeska; izvorno disanje i podrazumevani frontalni prikaz u igri ostaju očuvani. [Izvor, prompt i mere](../assets/images/sources/nemci/drvar-rifleman-side/generation.json) · [Priprema](../assets/images/sources/nemci/drvar-rifleman-side/prepare.py). Vizuelni pregled vlasnika sledi.

Cilj je kompletan, ponovo upotrebljiv lik sa stanjima `idle`, `move`, `run`, `attack`, `hit`, `dead`: mirovanje, napad, pogodak i pad nacrtani za bočni i frontalni borbeni pogled, uz zajednički korak i trčanje. Novi pogled čuva lice, odeću, opremu i stil iste osobe; pri frontalnoj paljbi vojnik nišani ka kameri. Postojeći prihvaćeni atlas ostaje sačuvan. Oznaka pogleda, gotov art, povezivanje u nivo i vizuelno odobrenje vlasnika zasebne su provere.

Kretanja ostaju odvojena: `move` je lagani korak, a `run` trčanje. Iste nacrtane klipove koristi svaki podržani borbeni pogled; promena pogleda ne uklanja jedno kretanje niti ga pretvara u drugo. Pri prevođenju starih naziva (`walk`, `move`) proveriti stvarni pokret, jer stari `move` ponegde označava trčanje.

Isti vojnik sa više nacrtanih pogleda ostaje jedna stavka kataloga, direktno na vrhu svoje frakcije, pre podele „Bočno”/„Spreda”. `artViews` povezuje njegove atlase po pogledu, a izbor „Pogled” menja atlas unutar iste stavke, uz istu prikazanu visinu figure, oslonac stopala i očuvano kadriranje; dva pogleda nisu dva lika. Posle napada ili pogotka vraća se baš prethodno izabrani korak ili trčanje, dok konačan pad ostaje trajan.

Svaki atlas 2D vojnika i njegovih dopunskih radnji u svojim podacima nosi `view`: `side` (bočno) ili `front` (spreda); stvarni prikaz otpozadi nosi `rear`. To je smer crteža pri borbi, nezavisno od projekcije nivoa: frontalni vojnik sme imati bočno nacrtan hod levo–desno. Kataloška priča navodi svoj `art`, a pogled čita iz `art.view`, bez ručnog razvrstavanja po igri. Isti podaci dostupni su prikazu u igri; oznaka sama ne potvrđuje da su sve radnje nacrtane ili da je telo već preneto na zajednički ugovor. Za podršku drugom pogledu potreban je zaseban nacrtan atlas iste osobe.

[Partizanski kurir](../pages/catalog.html#vojnici/partizanski-kurir) je prethodni jurišnik, preklasifikovan po odluci vlasnika 2026-11-29 bez promene piksela ili pokreta. Ima zaseban [atlas od 28 poza](../assets/images/game-ready/vojnici/partizanski-kurir-sprites.webp), ćeliju 288 × 256 sa razmakom 4 px, nezavisne mere, mirovanje, hod, oba pravca paljbe, pogodak i pad. [Izvori i priprema](../assets/images/sources/partizani/partizanski-kurir/generation.json) čuvaju poreklo i prvobitne promptove. Nemački duplikat je uklonjen; sva njegova mesta u Franji Kluzu koristi postojeći nemački strelac.


Partizanski puškomitraljezac koristi [detaljan zajednički atlas](../assets/images/game-ready/vojnici/partisan-lmg-sprites.webp) u Do Trsta, Franji Kluzu i [katalogu](../pages/catalog.html#vojnici/partizanski-puskomitraljezac). Stojeća figura ima 220 izvornih piksela, ćelija 288 × 256 i razmak 4 px. Svih 20 poza zadržava istu razmeru, a konačna poza trajne tragove krvi. Korak prati put, sva četiri trzaja staju između dva pucnja od 0,18 s, a metak izlazi iz nove cevi. Pri klečećoj paljbi prestaje kretanje ovog lika. [Izvor, prompt i priprema](../assets/images/sources/partizani/partisan-lmg/generation.json).

Pri registraciji glave ne koristiti nekritički najviši deo siluete. Gornji spremnik puškomitraljeza može preći iznad kape i pomeriti izračunato središte glave. Poravnati kapu ili lice odvojeno od opreme i uporediti sve kadrove rafala.

| Resurs | Metapodaci / izvor |
|---|---|
| Frontalni četnik — standardni klipovi za KT-01 | [Novi atlas](../assets/images/game-ready/vojnici/cetnik-strelac-spreda-sprites.webp), [izvor i prompt](../assets/images/sources/cetnici/frontalni-strelac-standard/generation.json), [priprema](../assets/images/sources/cetnici/frontalni-strelac-standard/prepare.py); mere `chetnikTrenchArt` u [frontStandingArt.js](../core/actor/soldiers/frontStandingArt.js). Gornji isečak za zaklon dolazi iz istog atlasa; stare slike i objekti ostaju do Claudeovog povezivanja. |
| Četnički mitraljezac — oba pogleda i trčanje | [Frontalni atlas i trk](../assets/images/game-ready/vojnici/cetnik-mitraljezac-spreda.webp), [izvor i prompt](../assets/images/sources/cetnici/mitraljezac-front/generation.json), [priprema](../assets/images/sources/cetnici/mitraljezac-front/prepare.py). Isti dugi rafal u oba pogleda, zajednički korak iz očuvanog bočnog atlasa i zaseban trk; jedna [stavka kataloga](../pages/catalog.html#vojnici/cetnik-mitraljezac/spreda). |
| Četnički mitraljezac — pogodak i pad | [Atlas](../assets/images/game-ready/vojnici/cetnik-mitraljezac.webp), [izvor i prompt](../assets/images/sources/cetnici/mitraljezac-hit-fall.json), [priprema](../scripts/prepare-cetnik-art.py). Zaseban konačan pogodak; isti osnovni crtež, dugi rafal i ostale sačuvane radnje. |
| Italijanski strelac — frontalne borbene poze | [Atlas](../assets/images/game-ready/vojnici/italijanski-strelac-spreda.webp), [izvor i prompt](../assets/images/sources/talijani/ustanak-strelac/front/generation.json), [priprema](../assets/images/sources/talijani/ustanak-strelac/front/prepare.py). Isti lik i postojeći hod, izbor pogleda u jednoj [stavci kataloga](../pages/catalog.html#vojnici/italijanski-strelac/spreda); frontalne borbene poze ostaju klečeće kao bočne. |
| Italijanski strelac — ustajanje i hod | [Dopunski atlas](../assets/images/game-ready/vojnici/italijanski-strelac-hod.webp), [izvor i prompt](../assets/images/sources/talijani/ustanak-strelac/walk/generation.json), [priprema](../assets/images/sources/talijani/ustanak-strelac/walk/prepare.py). Prva poza je očuvani klečeći kadar originalnog atlasa; borbene poze ostaju zajedničke igri i katalogu. |
| Četnički jurišnik — odobreni uzor kompletnog lika | [Objedinjeni prikaz](../pages/catalog.html#vojnici/cetnik-jurisnik), [frontalni atlas](../assets/images/game-ready/vojnici/cetnik-jurisnik-spreda.webp), [izvor i prompt](../assets/images/sources/cetnici/jurisnik-front/generation.json), [ponovljiva priprema](../assets/images/sources/cetnici/jurisnik-front/prepare.py). Vlasnik ga je prihvatio kao uzor kompletnog lika 2026-11-29; to nije potvrda završenog prenosa svih igara na zajedničko telo. |
| Italijanski strelac za Ustanak | [Atlas](../assets/images/game-ready/vojnici/italijanski-strelac-sprites.webp), [poreklo i priprema](../assets/images/sources/talijani/ustanak-strelac/generation.json), [radnje u katalogu](../pages/catalog.html#vojnici/italijanski-strelac). Prikaz 88 × 80 pri 40 px/m, kao kod partizanskog strelca. |
| Frontalna pešadija u Otpisanima | [Strelac sa puškom](../pages/catalog.html#vojnici/otpisani-strelac) i [stražar u šinjelu](../pages/catalog.html#vojnici/otpisani-strazar) dele isti pixel art stil. Njihovi atlasi ([strelac](../assets/images/game-ready/vojnici/otpisani-rifleman-pixel-sprites.webp) i [stražar](../assets/images/game-ready/vojnici/otpisani-sentry-pixel-sprites.webp)) imaju isti raspored redova za mirovanje, hod u oba smera, pucanje, pogodak i pad. |
| Automatar spreda | [Zajednički atlas](../assets/images/game-ready/vojnici/otpisani-submachine-gunner-pixel-sprites.webp) od 24 nacrtane poze koriste Otpisani i [katalog](../pages/catalog.html#vojnici/otpisani-automatar). Vidljiva stojeća figura ima 231 izvorni piksel, ćelija 256 × 256, razmak 4 px. Hod prati pređeni put, rafal traje 0,8 s uz pauzu do sledećeg, a bljesak prati cev kroz trzaj. Pad zadržava krvavu završnu pozu. [Poreklo i priprema](../assets/images/sources/nemci/otpisani-automatar/generation.json). |
| Mitraljezac iza zaklona | [Zajednički atlas](../assets/images/game-ready/vojnici/otpisani-machine-gunner-pixel-sprites.webp) za igru i [katalog](../pages/catalog.html#vojnici/otpisani-mitraljezac) čuva nisko klečanje, korak u čučnju u oba smera, paljbu prema igraču, pogodak i krvav pad. Ćelija 288 × 256, razmak 4 px, merilo stojeće figure 285 px. Klek u katalogu zauzima oko 126–136 px, bez razvlačenja na stojeću visinu. Kataloški rafal traje 2 s, a ritam igre ostaje zaseban. [Izvori i priprema](../assets/images/sources/nemci/otpisani-mitraljezac/generation.json). |
| Nemački vojnik spreda | [Poseban atlas](../assets/images/game-ready/vojnici/nemacki-vojnik-spreda.webp) ima 24 poze, lice sa brkovima i uniformu prema [bluzi iz 1943.](https://www.awm.gov.au/collection/C104954). Korak prati pređeni put, a strana koraka odgovara smeru na ekranu. Iznad zaklona vidi se isečak iste figure. [Katalog](../pages/catalog.html#vojnici/nemacki-vojnik-spreda) · [Izvori i priprema](../assets/images/sources/nemci/nemacki-vojnik-spreda/generation.json). |
| Punjenje nemačkog strelca | klip prati spremnik nacrtanog oružja i nije zamena za punjenje drugih pušaka |
| Nemac iz rova | [Zaseban atlas od 24 poze](../assets/images/game-ready/vojnici/nemac-u-rovu.webp) koristi isti [prikaz](../core/actor/soldiers/FrontSoldierSprite.js) u Neretvi, Otpisanima i [katalogu](../pages/catalog.html#vojnici/nemac-u-rovu). Hod prati pređeni put u oba smera. Isti lik ima mirovanje, nišanjenje, paljbu, pogodak i pad. Rov prikazuje isečak istog atlasa. [Poreklo i priprema](../assets/images/sources/nemci/nemac-u-rovu/generation.json). |
| The Germans Advance | [Zajednički prikaz](../core/actor/AdvanceSprite.js) za strelca, mitraljesca, strelca sa rancem, podoficira, Panzer III i vojnika na kupoli. Strelac ima čučeći hod, a podoficir znak rukom; klečanje, pucanje i davanje znaka zaustavljaju pomeranje. Položaj cevi je izmeren u kadrovima pucanja. Promo traje 24 s, sa 18 s scene i završnim [logom](../scenes/bitka/PromoLogo.js) u piksel fontu sajta, uz zvezdu; [vremenski tok](../scenes/bitka/PromoTimeline.js) pripada sceni. |

<a id="cetnici-bocni-spriteovi"></a>
Bočni četnici koriste [metapodatke atlasa](../core/actor/soldiers/cetnikArt.js) od 144 px po stojećoj figuri od 1,8 m. [Strelac](../pages/catalog.html#vojnici/cetnik-strelac), [jurišnik](../pages/catalog.html#vojnici/cetnik-jurisnik) i [mitraljezac](../pages/catalog.html#vojnici/cetnik-mitraljezac) su u katalogu. [Poreklo, promptovi i hashovi](../assets/images/sources/cetnici/generation.json) povezuju originalne uzore, precrtane izvore i završne atlase. [Priprema](../scripts/prepare-cetnik-art.py) meri oslonac i kraj cevi, pa pakuje kadrove sa providnim marginama. Referentne slike određuju izgled ove tri figure.

U 3D katalogu i u Opsadi Kraljeva su četnik strelac sa šajkačom, puškom i animacijama postojećeg partizana i četnik sa crnom šubarom izveden iz Nikoletine. Na šubari je nacrtana kokarda, a kosa i brada na teksturi lica i potiljka. [Četnik strelac](../pages/catalog.html#drugi-svetski-rat-3d/cetnik-strelac-3d) · [Četnik sa šubarom](../pages/catalog.html#drugi-svetski-rat-3d/cetnik-subara-3d)

[Četnik strelac · Pixel art](../pages/catalog.html#drugi-svetski-rat-3d/cetnik-strelac-3d/pixel-art) je probna varijacija sa starijim licem, prosedom bradom i jednobojnom odećom u paleti izvornog modela. Šajkača i kokarda koriste izvorne materijale. Četiri mape od 256 × 256 i mapa usana od jednog piksela zauzimaju oko 9,5 kB i oko 1,33 MiB sa mip nivoima. Model u Three.js ima 6.206 trouglova i deset grupa za crtanje nakon grupisanja po materijalu. [Izvor i priprema](../assets/images/sources/cetnici/cetnik-strelac-3d-pixel-art/generation.json).

Na [četniku sa šubarom](../pages/catalog.html#drugi-svetski-rat-3d/cetnik-subara-3d) je ručno precrtana kokarda M/72 na providnoj teksturi od 64 × 64. Orao, kruna, venac i monogram su u nijansama srebra, a između njih se vidi crna šubara. [Priprema i poreklo](../assets/images/sources/cetnici/kokarda-m72/source.json). [Muzejski predmet](https://www.pokmuz-ce.si/sl/zbirke/kokarda-s-kape-castnika-vojske-kraljevine-jugoslavije/).

Probna Pixel art varijacija četnika sa šubarom ima novo lice, kosu i gušću tamnu bradu na teksturi od 1024 × 1024. Obe varijacije koriste isti model, animacije i srebrnu kokardu, a osnovna ostaje prvi prikaz u katalogu. [Probna varijacija](../pages/catalog.html#drugi-svetski-rat-3d/cetnik-subara-3d/pixel-art) · [Poreklo i priprema](../assets/images/sources/cetnici/cetnik-subara-pixel-art/generation.json).

Šinjel je zimska uniforma.

Partizan otpozadi ima pogled iz zadnje tri četvrtine. Njegova [priča](../catalog/stories/partisans.js) koristi bočnu projekciju od 40 px/m, a Neretva ga prikazuje pri 38 px/m. Njegovo telo ostaje visoko 1,8 m. Perspektivu i razmeru prikaza zadaj kroz projekciju cele figure.

Neretva i Otpisani imaju istu perspektivu spreda i dele pešadiju spreda (odluka vlasnika, 2026-11-23): frontalni kandidati, Okupator i Nemac i Četnik spreda crtaju se i biraju za obe igre, a godišnje doba i dalje ograničava izbor po nivou. Hod spreda prati pređeni put, pa dužina koraka nacrtanog lika ide uz njegove metapodatke.

### Vozila i oruđa

| Resurs | Metapodaci / izvor |
|---|---|
| Sd.Kfz. 251 i Sd.Kfz. 222 | olupina drži jedan kadar |
| Sedam vozila za Do Trsta | Zündapp K600, BMW R12, Sd.Kfz. 231, Pz.Kpfw. 612, Horch 830 BL, Marder II i Elefant dele telo i prikaz u katalogu i nivou. Motori i automobil nemaju montirano oružje. |
| Odvojene cevi glavnih tenkova | [partizanska](../assets/images/game-ready/tenkovi/partizanski-tenk-cev-pixel.webp), [nemačka](../assets/images/game-ready/tenkovi/nemacki-tenk-cev-pixel.webp), [Somua](../assets/images/game-ready/tenkovi/somua-s35-barrel.webp) |
| Delovi oruđa | [poljski top: cev](../assets/images/game-ready/artiljerija/field-gun-barrel-pixel.webp) i [lafet](../assets/images/game-ready/artiljerija/field-gun-carriage-pixel.webp); [Flak: postolje](../assets/images/game-ready/artiljerija/flak38-postolje.webp) i [cev](../assets/images/game-ready/artiljerija/flak38-cev.webp); [PaK: postolje](../assets/images/game-ready/artiljerija/pak38-postolje.webp) i [cev](../assets/images/game-ready/artiljerija/pak38-cev.webp) |
| Utvrđeni položaji | [kuća-bunker](../assets/images/game-ready/artiljerija/house-bunker-pixel.webp), [betonski bunker](../assets/images/game-ready/artiljerija/betonski-bunker.webp), [oštećenje](../assets/images/game-ready/artiljerija/betonski-bunker-damaged.webp) i [ruševina](../assets/images/game-ready/wrecks/betonski-bunker.webp), [obalni položaj](../assets/images/game-ready/polozaji/mitraljesko-gnezdo-odozgo.webp), [mitraljez](../assets/images/game-ready/polozaji/shore-mg-gun.webp), [posada](../assets/images/game-ready/polozaji/shore-mg-crew.webp) |
| Bunker: sačuvana studija bolnice, nije povezana sa igrom | [slika](../assets/images/buildings/bunker-house.png) |
| Osnovni brodovi | [partizanski čamac](../assets/images/game-ready/brodovi/partizanski-camac.webp), [oštećenje](../assets/images/game-ready/brodovi/partizanski-camac-damaged.webp), [olupina](../assets/images/game-ready/wrecks/partizanski-camac.webp), [S-30: trup](../assets/images/game-ready/brodovi/schnellboot-s30.webp), [palubno oruđe](../assets/images/game-ready/brodovi/s30-deck-gun.webp) |

Poljski top Ustanka je zajednički prihvaćen crtež za obe posade. Sličnost sa [Schneiderom 155 L iz 1918.](https://en.wikipedia.org/wiki/Canon_de_155_L_mod%C3%A8le_1918_Schneider) je procena vlasnika i agenta, bez potvrde tipa ili istorijske upotrebe u tom nivou; pri novom artu ne predstavljati ga kao potvrđen laki top od 75 mm.



### Avioni

[B-17 Flying Fortress](../assets/models/aircraft/boeing-b-17-flying-fortress/README.md) u Ratweeku i katalogu koristi lakšu geometriju i izvorne teksture. Paneli, oznake i razlika između stakla i oplate već se jasno čitaju na postojećem prikazu, pa je zadržan izvorni izgled.

[B-25 Mitchell · Pixel art](../pages/catalog.html#letelice-3d/bombarder-b-25-3d/pixel-art) je podrazumevani izgled u katalogu. Staklo nosa, kabine i kupola je prigušeno, a lim nosi pikselizovane spojeve i tragove habanja uz očuvane oznake. Osam lossless WebP mapa upola je manje po strani od izvornih i ukupno zauzima oko 40 kB, odnosno oko 1,25 MiB dekodirano sa mip nivoima. Ista mreža ima 17.489 trouglova i 36 primitiva u GLB-u. U igri se koristi osnovni izgled. [Poreklo i priprema](../assets/models/aircraft/north-american-b-25-mitchell/art-source/generation.json).

[Avro Lancaster · Pixel art](../pages/catalog.html#letelice-3d/bombarder-3d/pixel-art) je podrazumevani izgled u katalogu. Svih 17 mapa nacrtano je od praznog platna, uz postojeći UV raspored. Novi crteži pokrivaju kamuflažu, donje površine, motore, staklo, zakovice i RAF oznake. Lossless WebP mape imaju iste dimenzije i ukupno oko 7 kB. GLB ima 9.057 trouglova i 51 primitivu pre zamene diskova elisama. [Poreklo i priprema](../assets/models/aircraft/bomber-lancaster/art-source/generation.json).

[B-24 Liberator · Pixel art](../pages/catalog.html#letelice-3d/bombarder-b-24-3d/pixel-art) je probni izgled u katalogu. Maslinasti lim iznad, sivoplav ispod, paneli i američke oznake su nacrtani od praznog platna. Projekcija gornje, donje i bočne mape prati postojeću mrežu i pokriva površine bez upotrebljivog UV rasporeda. Tri lossless WebP mape zauzimaju oko 5 kB, odnosno oko 2 MiB dekodirano sa mip nivoima. Model zadržava 25.971 trougao i 20 primitiva. [Poreklo i priprema](../assets/models/aircraft/consolidated-b-24-liberator/art-source/source.json).


| Resurs | Metapodaci / izvor |
|---|---|
| Bočni avioni | [Bf 109: trup](../assets/images/game-ready/avioni/bf109-telo.webp), [oštećenje](../assets/images/game-ready/avioni/bf109-damaged.webp), [propeler](../assets/images/game-ready/avioni/bf109-propeler.webp); [Ju 87: trup](../assets/images/game-ready/avioni/ju87.webp), [oštećenje](../assets/images/game-ready/avioni/ju87-damaged.webp) |
| Avioni Visa i Il-2 iz kataloga | [mere modela](../core/actor/aircraft/fighterBomberPlanes.js); varijanta žutog nosa koristi veliki Bf 109 sa lokalnom promenom palete. Il-2 ostaje samo u katalogu. |

Pripremljeni Sd.Kfz. 251, He 111, Storch, M15/42, StuG III, Hotchkiss i plovila imaju osnovu od 40 px/m; cele figure Nemca i Četnika spreda imaju vidljivu visinu 180 px pri 100 px/m. Veći dostupni izvori ponovo se pripremaju bez uvećavanja sitnog rastera. Prikaz patrolnog plovila čita `pixelsPerMetre` iz njegovih metapodataka; fiksnih 25 px/m posle promene izvora pogrešno bi uvećalo brod. Pri promeni atlasa obnoviti i geometriju priključaka, izlazne slike i manje kopije za učitavanje.

<a id="3d-avioni"></a>
**3D avioni (2026-11-26).** Preuzeti modeli su u [aircraft](../assets/models/aircraft), po jedan folder po avionu, sa README-om i pregledom; posle dodavanja ili premeštanja obnoviti [art katalog](KATALOG.md#art-katalog). Redosled uvoza vodi [veština za uvoz asseta](../.agents/skills/game-asset-import/SKILL.md).
- Trouglovi se ne smanjuju, jer automatsko smanjenje u Blenderu lomi modele u igri, iako ih Blender iscrta dobro. Smanjuju se samo ugrađene slike, na najviše 512 px, [pripremom](../scripts/shrink-glb-textures.py). Pretežak model zamenjuje vlasnik lakšim.
- Smer nosa i veličinu meriti u three.js, kao što ih igra učitava: Blender je visinu B-25 izmerio bez velikog diska elise, pa je avion ispao za petinu manji. Bombarderi imaju raspon krila 0,585 stvarnog, kao Lancaster; lovci su stvarne veličine.
- Elise se okreću oko svoje ose najbliže liniji leta ([prikaz aviona](../core3d/actor/aircraft/WarplaneModel.js)). Elisi čije je ishodište van osovine prikaz sam postavlja osovinu u sredinu lopatica. Providne diskove umesto lopatica (B-17, B-25, Lancaster) prikaz sakriva i preko njih vrti [elisu B-24](../assets/models/aircraft/consolidated-b-24-liberator/propeller.glb), trokraku Hamilton Standard, koju su ti avioni nosili.

<a id="dopune-iz-plana-ideja--predaja-arta"></a>
### Zajedničke dopune aktera

Komandir Panzera III ima pogodak i pad u [istom atlasu](../assets/images/game-ready/vojnici/advance-commander.webp). Posle pogotka klone preko ivice kupole i ostaje da visi spolja dok tenk vozi. Ćelija ima dodatni prostor ispod istog sidrišta za ruke koje vise. Katalog nudi stanje „Komandir pogođen“, a Otpisani koriste isti prikaz. [Poreklo i priprema](../assets/images/sources/nemci/panzer-commander/source.json).

[Panzer III](../assets/images/game-ready/tenkovi/panzer-iii-damage.webp) i [T-34-85](../assets/images/game-ready/tenkovi/t34-85-damage.webp) imaju nacrtane proboje oklopa preko živih kadrova i zasebne olupine sa oštećenim gusenicama i cevima. Oštećenje se vidi od prvog pogotka, a uništeni tenk zadržava crtež olupine na istom osloncu. Panzer deli prikaz sa Otpisanima. [Poreklo i priprema](../assets/images/sources/tenkovi/advance-tank-damage/generation.json).

Partizanski tenk, Tigar I, M15/42, StuG III, Hotchkiss 2D i Somua S35 imaju nacrtane tragove pogotka kao providan sloj preko animiranog trupa i [bljesak na ustima cevi](../assets/images/game-ready/efekti/plamen-pucnja-sprites.webp) pri paljbi. Panzer III koristi isti bljesak u stanju `attack`. [Poreklo i priprema](../assets/images/sources/tenkovi/standard-tank-condition/generation.json).

Renault FT i Hotchkiss H35 3D koriste zasebne [maske oštećenja](../assets/models/tank/condition/armor-hits.webp) i [olupine](../assets/models/tank/condition/armor-wreck.webp) na postojećim mrežama. Uništeni tenkovi miruju ravno na gusenicama, sa oštećenjem vidljivim na oklopu. U 2D i 3D katalogu kopnena vozila imaju stanje `dead` za prikaz bitke i **Olupina** za scenografiju, sa završnim oštećenjima bez vatre i dima. Obe maske 3D tenkova su 256 × 160 i dele se između modela, uz oko 0,42 MiB za dekodirani RGBA i mip nivoe. [Prikaz oštećenja](../core3d/actor/derived/tankCondition.js).

<a id="gradacija-unistenja"></a>
Oštećenja vozila i oruđa čine obaveznu gradaciju u katalogu. Prvi pogodak ostavlja lokalne tragove na prepoznatljivoj izvornoj boji. Uništenje zadržava te tragove i dodaje širu garež, više ogoljenog materijala i oštećenja siluete gde postoje. Uporediti trajni art ispravnog, pogođenog i uništenog aktera bez čestica, iz istih uglova i pod istim svetlom, pa proveriti razliku između aktivnog uništenja i hladne olupine u prikazu kataloga. Kod poljskog topa obe teksture polaze od istih centara udara i useka na izvornim koordinatama. [Faze u katalogu](KATALOG.md#obavezne-faze-unistenja) · [Priprema pogotka](../scripts/paint-field-gun-hit.py) · [Priprema olupine](../scripts/build-field-gun-wreck.py)

Opel Blitz i nemački vojni kamion u 3D katalogu voze napred, a točkovi se okreću oko svojih osovina prema pređenom putu. U stanju uništenja kamioni staju, uz nagoreli lim, razbijene daske, plamen i dim kod motora. Svaki model ima svoju masku od 256 × 160 na postojećoj mreži. Nemački vojni kamion ima zatamnjeno providno staklo, koje nestaje u stanju uništenja. [Maska za Opel Blitz](../assets/models/vehicle/truck/opel-blitz/wreck.webp), [maska za nemački vojni kamion](../assets/models/vehicle/truck/army-truck/wreck.webp), [izvor i priprema](../assets/images/sources/vehicles/3d-truck-wrecks/generation.json).

[Hotchkiss H35](../assets/models/tank/hotchkiss-h35.glb) ima dva zasebna prstena od po 208 trouglova. Na svakom je U srazmeran pređenoj dužini prstena i prelazi od 0 do 109, a V opisuje širinu i bočne ivice. Gusenice u katalogu i Opsadi Kraljeva koriste [isti proračun](../core3d/actor/derived/HotchkissTracks.js) pređenog puta za svaku stranu. [Skripta](../scripts/prepare-kraljevo-models.py) iz izvornog GLB-a sa SHA-256 `7469f3e17424366ba746b3d61f6108c0d25767f69c654ffa781f41680c36cec2` gradi prstenove i ugrađuje ponovljivi crtež jednog članka.

Na istom modelu cev i maska su zasebno dete kupole (`turret → gun → muzzle`). Lokalna X osa prolazi kroz masku na `[-0.155, 0.367, 0.55]` u koordinatama kupole. Usta cevi u mirovanju ostaju na `[-0.155, 0.367, 1.3664]`, a pozitivan ugao spušta cev. Dva trougla iza maske pokrivaju otvor pri spuštanju od 6°. [Priprema modela](../scripts/prepare-kraljevo-models.py) · [Provera u katalogu](../tests/unit/catalogResources.test.js).

Nedostajuće resurse i ograničenja vodi [plan](PLAN.md#art).

Dodatna plovila imaju zasebne opise. Generički nacrtan brod ili projektna mera nisu potvrda istorijske klase i njenog prisustva u konkretnoj bici.

### 3D

**Fasade Kraljeva.** Tri prednje fasade, ruševina i zajednička zadnja strana imaju jednostavniji krečni malter, kamene sokle, drvenu stolariju i gvozdene ograde. Mape imaju izvorne dimenzije, a kuće koriste postojeću geometriju od 12 trouglova i šest materijala. Pet WebP mapa zajedno ima 555 kB prema 434 kB za izvorne slike, uz isti broj piksela za dekodiranje. [Katalog](../pages/catalog.html#scenografija-3d/kuca-sa-fasadom) i [izvori](../assets/images/sources/buildings/kraljevo-fasade/generation.json).

<a id="3d-pixel-art"></a>
**Pixel art za 3D aktere (vlasnik, 2026-11-26).** Odobreni uzor i podrazumevani kataloški prikaz je [Koča · Pixel art](../pages/catalog.html#drugi-svetski-rat-3d/partizan-3d/pixel-art). Za ostale 3D aktere crtati nove teksture u paleti postojećeg 2D arta, sa oštrim pikselima i jasnim oblicima. Koristiti postojeće UV koordinate, geometriju, kostur i pokrete, pa proveriti teksturu na modelu izbliza i u pokretu. Postupak, optimizaciju modela i redosled varijacija vodi [veština za 3D pixel art](../.agents/skills/game-actor-art-3d/SKILL.md).

Na odobrenom borcu maskirna šara pripada jakni i rukavima, a jednobojne braon pantalone dobijaju senke od svetla u sceni. Lice ima sopstveni identitet, sa kratkom crnom kosom, brkovima i očima boje lešnika. Crvena petokraka stoji niže na kapi i ima oštar obris. [Izvori i priprema tekstura](../assets/images/sources/partizani/sutjeska-pixel-art/generation.json).

<a id="nemacki-strelac-pixel-art"></a>
Strelac iz The Germans Advance ima [novi atlas](../assets/images/game-ready/vojnici/advance-rifleman.webp) sa 160 px po stojećoj figuri i zasebnim pogotkom i padom. Hod i hod s nišanjenjem imaju po 12 poza. [Izvori i priprema](../assets/images/sources/nemci/advance-strelac/generation.json).

Mitraljezac iz iste scene ima [novi atlas](../assets/images/game-ready/vojnici/advance-gunner.webp) sa 180 px po stojećoj figuri, 12 poza hoda, paljbom, pogotkom i padom. Katalog i promo koriste isti atlas. [Izvori i priprema](../assets/images/sources/nemci/advance-mitraljezac/generation.json).

Strelac sa rancem koristi [jedan atlas](../assets/images/game-ready/vojnici/advance-backpack.webp) sa 180 px po stojećoj figuri, 12 poza hoda, paljbom, pogotkom i padom sa tragovima krvi. Ranac i smotano ćebe ostaju deo lika kroz sve poze. [Izvori i priprema](../assets/images/sources/nemci/advance-strelac-ranac/generation.json).

Podoficir iz The Germans Advance koristi [jedan atlas](../assets/images/game-ready/vojnici/advance-officer.webp) sa 179 px po stojećoj figuri, 12 poza hoda, šest poza davanja znaka, pogotkom i padom sa tragovima krvi. [Izvori i priprema](../assets/images/sources/nemci/advance-podoficir/generation.json).

[Nemački strelac · Pixel art](../pages/catalog.html#drugi-svetski-rat-3d/nemacki-vojnik-3d/pixel-art) je probna varijacija na postojećem modelu iz Drvara, Kraljeva, Aerodroma i Crvenog krsta. Sivomaslinasta uniforma, kožni kaiševi i lice su precrtani na istoj UV mapi. Telo ima 7.436 trouglova i jedan materijal, odnosno jedan poziv za crtanje tela po prolazu. Drvar spušta po devet padobranaca u jednom naletu. Nova mapa od 512 × 512 ima 251 kB, a ugrađeni JPEG od 2048 × 2048 ima 716 kB. Sa mip nivoima nova mapa zauzima oko 1,33 MiB prema oko 21,33 MiB za RGBA original. [Izvor i priprema](../assets/images/sources/nemci/german-soldier-pixel-art/generation.json).

[Nemački vojnik s teškom opremom · Mitraljez · Pixel art](../pages/catalog.html#drugi-svetski-rat-3d/nemacki-mitraljezac-3d/pixel-art) je probni prikaz za model iz 3D Tank, Aerodroma i Crvenog krsta. Precrtani su lice, oko, pantalone i torba, a tkanina na tunici i školjka šlema dorađene su uz očuvane oznake. Šest novih WebP mapa ima ukupno oko 177 kB. Smanjene mape lica i oka daju oko 1,19 MiB za šest zamenjenih tekstura sa mip nivoima, prema približno 1,50 MiB za iste ugrađene teksture. Isti model u Three.js ima 10.281 trougao i 23 grupe za crtanje; varijacija čuva skelet i mitraljez. [Izvor i priprema](../assets/images/sources/nemci/german-heavy-pixel-art/generation.json).

[Mitraljez · Pixel art · Drugo lice](../pages/catalog.html#drugi-svetski-rat-3d/nemacki-mitraljezac-3d/pixel-art-drugo-lice) je podrazumevani kataloški prikaz sa svetlijom kosom, obrijanim licem i sivoplavim očima. Koristi istu uniformu, šlem, oznake i opremu kao prvi Pixel art prikaz, uz samo dve dodatne mape od 128 × 128 i 64 × 64. [Izvor i priprema](../assets/images/sources/nemci/german-heavy-pixel-art/generation.json).

<a id="drug-crni-pixel-art"></a>
[Radnik · Pixel art](../pages/catalog.html#drugi-svetski-rat-3d/radnik-3d/pixel-art) je probni izgled na postojećem modelu sa puškom. Potamnjena kapa, izbledela plavosiva košulja, maslinaste pantalone, lice i potiljak koriste postojeće UV mape. Telo ima 9.921 trougao i 18 mreža sa po jednim materijalom. Isti model nosi igrača u Liberated City i koristi se za saborce u Drvaru i Kraljevu. Četiri mape od 256 × 256 i potiljak od 32 × 32 zajedno imaju 257 kB. Pri istom RGBA formatu i mip nivoima, pet izmenjenih mapa zauzima oko 1,34 MiB prema 4,33 MiB za izvornike. [Izvor i priprema](../assets/images/sources/partizani/crni-pixel-art/generation.json).

<a id="brka-pixel-art"></a>
[Brka · Pixel art](../pages/catalog.html#drugi-svetski-rat-3d/borac-pokreta-otpora-3d-s-brkovima/pixel-art) zadržava brkove i pušku Berthier varijacije sa sivom kapom. Precrtani su lice, kapa, jednobojna svetla košulja i sive pantalone sa blagim senkama uz šavove. Isti model kao kod [Druga Crnog](#drug-crni-pixel-art) ima 9.921 trougao i 18 mreža sa po jednim materijalom. Četiri mape od 256 × 256 imaju ukupno 230 kB i oko 1,33 MiB dekodirano sa mip nivoima. Mapa potiljka deli se sa Drugom Crnim. [Izvor i priprema](../assets/images/sources/partizani/brka-pixel-art/generation.json). Na ramenu je pomerena ivica novog crteža izložila praznu pozadinu atlasa. Pri precrtavanju proveriti šavove na samom modelu i produžiti boju tkanine preko ruba UV ostrva da prazni pikseli ne uđu u šav.

<a id="brka"></a>
[Sava · Osnovna](../pages/catalog.html#drugi-svetski-rat-3d/partizan-jednostavan-model-3d/original) ima šire lice, punije brkove i zulufe, tamnu kosu do kragne i tamne mat pantalone. Vlasnik je prihvatio izgled 25. 11. 2026. prema [portretu Save Kovačevića](https://commons.wikimedia.org/wiki/File:Savo_Kova%C4%8Devi%C4%87.jpg) i [fotografiji sa Crkvica](https://commons.wikimedia.org/wiki/File:Narodni_heroj_Sava_Kova%C4%8Devi%C4%87.jpg). Katalog i igre koriste isti [FBX](../assets/models/character/soldier/partisan-lowpoly.fbx), sa postojećim skeletom i animacijama.

<a id="savo-pixel-art"></a>
[Sava · Pixel art](../pages/catalog.html#drugi-svetski-rat-3d/partizan-jednostavan-model-3d/pixel-art) je podrazumevani prikaz u 3D katalogu. Precrtani su lice sa obrvama, kosa i brkovi, maslinasta kapa i jednobojna bluza, te tamnosive pantalone. Četiri odvojene mape od 256 × 256 rešavaju preklapanje UV ostrva različitih materijala. Zauzimaju oko 10 kB na disku i oko 1,33 MiB sa mip nivoima. Isti FBX ima 5.964 trougla u dve mreže i deset grupa za iscrtavanje posle grupisanja po materijalu. U Drvaru se za kolonu od 33 borca već koristi instanciranje. [Izvor i priprema](../assets/images/sources/partizani/savo-pixel-art/generation.json).

U 3D Pixel art prikazu uklonjena su 44 trougla kapuljače. Leđa su popunjena sa 16 trouglova vezanih za postojeći kostur, pa probna bluza ukupno ima 5.936 trouglova. Osnovna varijacija otvara izvorni FBX. [Geometrija bluze](../core3d/actor/derived/ww2/savoBlouse.js).

[Sava · Braon · Berthier · Pixel art](../pages/catalog.html#drugi-svetski-rat-3d/partizan-jednostavan-model-3d/smedji-pixel-art) u katalogu koristi istu bluzu s niskom kragnom, pušku varijacije `smedji` i novu mapu braon vune od 256 × 256 (1,9 kB). Mape lica, kose i pantalona deli sa podrazumevanim Pixel art prikazom. [Izvor i priprema](../assets/images/sources/partizani/savo-pixel-art/generation.json).

<a id="savo-2d"></a>
[Partizanski zastavnik](../pages/catalog.html#vojnici/zastavnik) u Ustanku i katalogu koristi [jedan atlas svih 16 poza](../assets/images/game-ready/vojnici/partisan-bearer.webp). Prihvaćeni izvorni pikseli mirovanja i hoda ostaju očuvani, a pogodak i pad dobijaju trajno nacrtanu krv. [Italijanski zastavnik](../pages/catalog.html#vojnici/zastavnik-italijanski) ima [zaseban atlas istih radnji](../assets/images/game-ready/vojnici/italian-bearer.webp), sa očuvanom uniformom i šlemom. Sve poze jednog lika dele jednu izvornu razmeru, bez pojedinačnog razvlačenja ili sitnog atlasa samo za hod. Na merilu 100 px/m telo ima oko 180 px; italijansko pero seže iznad njega. Zastave su postojeće odvojene slike, u fizičkoj razmeri lika. Korak prati pređeni put, a pad obara i motku i zastavu. [Partizanski izvor i priprema](../assets/images/sources/partizani/partisan-bearer-redraw/generation.json) · [Italijanski izvor i priprema](../assets/images/sources/talijani/italian-bearer/generation.json).

<a id="zastave-za-ustanak-i-jablanicu"></a>
Posle poređenja vlasnik je izabrao da Ustanak, katalog i Jablanica zadrže originalne zastave. Kao rezerva su sačuvani pixel art crteži [partizanske zastave](../assets/images/game-ready/zastave/partizanska-zastava.webp) i [italijanske trobojke sa štitom Savoja](../assets/images/game-ready/zastave/zastava-kraljevine-italije.webp). [Poreklo i priprema](../assets/images/sources/zastave/ustanak-jablanica/source.json).

<a id="sutjeska-drug-marko"></a>
**Uzor za Kočin lik (vlasnik, 27. 11. 2026).** [Portret Koče Popovića iz Drvara, 1943.](../assets/images/sources/partizani/sutjeska-pixel-art/koca-popovic-drvar-1943.jpg) glavni je uzor za lice i kosu. [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ko%C4%8Da_Popovi%C4%87.jpg) navodi poreklo, autora isečka i licencu.

[Portret 1943](../pages/catalog.html#drugi-svetski-rat-3d/partizan-3d/portret-1943) je probna varijacija za poređenje sa [Pixel artom](../pages/catalog.html#drugi-svetski-rat-3d/partizan-3d/pixel-art). Prelaz preko obraza i vilice je omekšan na mapi lica od 192 × 192, a poseban crtež oka od 64 × 64 poravnat je prema otvorima oba kapka. Isti model ima 9.704 trougla i tri materijala grupisana za prikaz. Varijacije dele teksturu odeće. [Izvor i priprema](../assets/images/sources/partizani/sutjeska-pixel-art/generation.json).

Vlasnik je 25. 11. 2026. prihvatio [Sutjesku](../pages/catalog.html#drugi-svetski-rat-3d/partizan-3d/sutjeska) kao izgled lika „Koča” za 3D scene. [Zajednički izgled](../core3d/actor/derived/ww2/sutjeskaLook.js) koriste katalog, Liberated City, Spomenici i prikazi istog partizana u Jablanici i 3D Tank. Mlađe lice, kestenjasta kosa, smeđe oči, veća crvena petokraka i braon pantalone primenjuju se na kopiji postojećeg modela sa istim skeletom. [Maskirna](../pages/catalog.html#drugi-svetski-rat-3d/partizan-3d/original) i [Osnovna](../pages/catalog.html#drugi-svetski-rat-3d/partizan-3d/strelac) i dalje su dostupne u katalogu. [Fotografija sa Sutjeske](https://commons.wikimedia.org/wiki/File:Druga_proleterska_divizija_na_Sutjesci.jpg) je polazište za izgled.

<a id="preuzeto-drvece"></a>
Preuzeto drveće (2026-11-26) sklapa se u Blenderu iz izvornog OBJ ili `.blend` fajla i izvozi kao GLB sa WebP teksturama. Lišću se pri tom popravljaju tri stvari:
- prozirnost je oštar izrez (`alphaMode: MASK`), a ne mešanje, da nema grešaka u redosledu crtanja i da senke prate list;
- senčenje lista je usmereno naviše u svetu, pa je krošnja osvetljena i u scenama samo sa svetlom neba (Kraljevo);
- svaki list ima i zadnju stranu kao posebnu površinu, jer three.js dvostranoj površini otpozadi okreće senčenje naniže, pa je list bio crn.

Stablo zadržava normale okrenute spolja. Duplikati u drugim kolekcijama `.blend` fajla (lipa je imala dva preklopljena stabla) se uklanjaju. Modeli u metrima nisu: visinu daje `size` sa `fitVisible`.

Modele, skinove i klipove pregledati u [katalogu](../pages/catalog.html). Poreklo i licence ostaju uz modele; organizacija kataloga prati [pravila kataloga](KATALOG.md#stavke-kataloga-i-varijante).

Poljski top u [katalogu](../pages/catalog.html#artiljerija-3d/poljski-top-3d) ima [poseban prikaz oštećenja](../core3d/actor/artillery/FieldGunDamage.js): na 75% zdravlja boja je potamnela i nagorela, na 50% se razlabavljuje točak, na 25% spušta lafet, a `dead` ostavlja razdvojene točkove, spuštenu cev i rasklopljene krakove lafeta. Delovi su izvedeni iz trouglova izvornog GLB-a, uz očuvanje njegovih normala i boja; izvorni model i materijali se ne menjaju. Svaki otkinuti sklop zasebno naleže na tlo. U katalogu zdravlje pripada topu; „Pogođena posada” obara zasebnog člana, a Reset vraća zdrav top i živu posadu. Ovaj prikaz nije uključen u Jablanicu, gde smrt posade ostavlja top uspravno.

Pogoci topa u katalogu koriste [slojeviti efekat](../core3d/actor/artillery/GunImpactCloud.js): varnice traju oko desetinke sekunde, uz kratak oblačić prašine i sitne metalne opiljke. Ispod polovine zdravlja dodaje se malo dima, a na četvrtini i niže nekoliko krupnijih komada. Efekti završavaju sami, delovi padaju do tla, a ponovljeni pogoci koriste isti ograničeni skup objekata. Katalog izričito uključuje ovu dopunu; postojeći efekat u Jablanici ostaje zaseban.

<a id="minobacac-81-3d"></a>
Minobacač za Jablanicu je originalna vizuelna interpretacija italijanskog tipa 81/14 Mod. 35: [GLB](../assets/models/weapon/mortar-81-mod35/model.glb), [odvojena mina](../assets/models/weapon/mortar-81-mod35/round.glb) i [MIT licenca](../assets/models/weapon/mortar-81-mod35/LICENSE.txt). Cev ima tačku `Muzzle`; ovo nije precizna muzejska rekonstrukcija.

[Proba u katalogu](../pages/catalog.html#artiljerija-3d/minobacac-81-3d) koristi [posadu i radnju](../core3d/actor/artillery/MortarCrew.js): dva postojeća italijanska lika bez pušaka, `idle`, `load` (držanje mine iznad otvora), `attack` (ubacivanje, blesak/dim i povratak), `dead`, pojedinačni pogoci i Reset. Šake prate minu i komande minobacača; gubitak jednog člana zaustavlja rad. Po poslednjoj odluci vlasnika minobacač ostaje samo u katalogu; uklonjen je iz Jablanice zajedno sa zaklonom i borbenom logikom.

<a id="cannon-kanjon-neretve"></a>
<a id="battle-for-jablanica-kanjon-neretve"></a>
Za Battle for Jablanica važe [kontekst i izbor scene](KONTEKST.md#battle-for-jablanica); [model topa](../assets/models/weapon/cannon/field-gun-75.glb) i podaci scene određuju postojeći prikaz.

Jablanica koristi [WebP uniforme bez gubitka](../assets/models/character/soldier/partisan-wool-uniform.webp), izveden iz [prihvaćenog PNG-a](../assets/models/character/soldier/partisan-wool-uniform.png) pomoću [pripreme](../scripts/prepare-jablanica-texture.py). Skripta proverava jednakost dekodiranih RGBA piksela; dimenzije ostaju 1254×1254. [Optimizacija figura](../core3d/assets/optimizeGeometry.js) grupiše neprozirne trouglove po materijalu, bez promene položaja, normala, UV koordinata, boja, kostiju i težina; providni materijali zadržavaju redosled. Izvorni modeli se ne menjaju, a instance u nivou dele pripremljenu geometriju.

## UI ikonice

[UI atlas](../assets/images/ui/pixel-icons.webp) sadrži 19 ikonica u providnim ćelijama od 64 × 64 px. Svaka je nacrtana u punoj rezoluciji, sa glatkim ivicama, podebljanom konturom i jednostavnom siluetom. Prasak označava pucanje svim vrstama oružja, a čučanj koristi obrnuti znak za skok. [Izvor i koordinate](../assets/images/sources/ui-icons/source.json) čuvaju i uzore iz igara o Drugom svetskom ratu, a [crtež](../assets/images/sources/ui-icons/draw.py) ponovljivu pripremu. Zvanični [žeton](../assets/images/ui/coin.gif) koristi se kao zasebna slika. Igre ikonice uzimaju samo preko [icons.js](../core/io/icons.js), koji ih pravi iz koordinata atlasa; atlas sadrži samo ikonice koje neka igra prikazuje (vlasnik, 2026-11-28). Svaka se crta u punoj rezoluciji: uvećan stari crtež vlasnik smatra fušerajem i ne prihvata ga. Posle izmene crteža `draw.py` se pokreće ponovo, a novi atlas dobija novu adresu, pa ga pregledač ne uzima iz keša.

## Slike aktera kao lossless WebP

Slike u [game-ready](../assets/images/game-ready) čuvaju se samo kao lossless WebP: svaki RGBA piksel, i ispod providnih, isti je kao u ranijem PNG-u, a fajlovi su oko trećinu manji. Igra i katalog ih učitavaju direktno, bez kopija i mape zamene. Codex isporučuje novi art aktera kao lossless WebP, sa sačuvanom bojom ispod providnih piksela (`exact`).

## Pravila pripreme i predaje pozadina

- Čitljivi oblici, manje sitnih elemenata i miran prostor iza jedinica. Koristiti istorijski primerenu arhitekturu, sezonu i opremu; [izvori](ISTORIJA.md) određuju granice rekonstrukcije.
- Paletu, osvetljenje i gustinu piksela uskladiti sa prihvaćenim uzorom igre. Loše uklapanje ne prikrivati nasumičnim rotacijama, sečenjem silueta ili globalnim zamućenjem; ponavljanje izdvojenih slika nije zamena za celovit ambijent.
- Novu kompoziciju pozadine pripremiti kao zaseban fajl i uporediti je sa prihvaćenom verzijom u istom kadru igre. Samostalna studija kanjona Neretve sačuvana je kao rezerva nakon što je vlasnik izabrao staru pozadinu za nivo.
- Osnovna slika nema zamrznute žive ljude, zastave, životinje, vozila, oblake, dim ili plamen. Potrebni živi elementi su odvojeni i prate vreme scene i pauzu prema [pravilima animacije](ANIMACIJA-POZADINE.md). Naslikan znak na zidu može ostati statičan. Voda zasad ostaje mirna po odluci vlasnika; odbačeni efekat svetlih tragova ne vraćati.
- Metapodaci čuvaju dimenzije, liniju tla i žarišta u izvornim pikselima. Linija tla nije horizont ni sidrište čizama. Pri promeni razmere slike jednako prevesti tlo, efekte i projektile.
- Predaja sadrži izvor, stvarni prompt, poreklo, hashove, ponovljivu pripremu i pregled sa jedinicama u 1280×720 i 1024×768. Pozadine imaju pregled u sceni. Nove i precrtane zgrade i rekviziti dobijaju zasebne stavke prema [pravilima kataloga](KATALOG.md#upotreba).
- Prihvaćena pozadina ostaje PNG, a igre učitavaju WebP iste slike, oko sedam puta manji, koji pravi [skripta](../scripts/webp-backgrounds.py) za svaku pozadinu koju kod igre navodi. Posle izmene PNG-a pokrenuti je ponovo.

<a id="šest-ambijenata-sadašnjih-nivoa"></a>
<a id="batina-izabrana-animirana-pozadina"></a>
Oba bombaša imaju dopunski atlas sa četiri cele nacrtane poze reakcije na pogodak (320 ms): [original](../assets/images/game-ready/vojnici/bombas-original-hit.webp) i [puška](../assets/images/game-ready/vojnici/bombas-2-hit.webp). Ćelija ostaje 256 × 256 sa rubom 4 px; skala i oslonac na stopalima izmereni su prema njihovoj postojećoj idle pozi. [Poreklo originala](../assets/images/sources/partizani/bombas-original-hit/generation.json) i [poreklo druge varijante](../assets/images/sources/partizani/bombas-rifle-hit/generation.json) sadrže zahtev generatoru, izvor, pripremu i hash vrednosti. Glavni atlasi su netaknuti. Tokom bacanja zadržava se nacrtana poza sa punom ili praznom šakom prema stvarnom trenutku otpuštanja bombe; zaseban hit je ne sme prekriti i vratiti bombu u ruku.

### Izvori pozadina

**Vis — pogodak i oštećenja aviona.** [Nacrtani slojevi](../assets/images/game-ready/efekti/aircraft-top-damage.webp) dodaju se od prvog gubitka zdravlja, pojačavaju ispod polovine i ostaju na uništenom avionu; svaka faza zadržava prethodne tragove. [Izvor, promptovi i priprema](../assets/images/sources/efekti/aircraft-top-damage/generation.json). [Prikaz](../core/actor/aircraft/FighterBomberSprite.js) zadržava nacrtana oštećenja, a popravka vraća odgovarajući izgled. Ceo avion ne sme zasvetleti pri pogotku (vlasnik, 2026-11-29). Varnice pri kontaktu metka prikazuje samo igra Vis, na stvarnoj tački udara koju prenosi mehanika projektila. Sudar i njegove varnice ne dodavati u katalog; tamo ostaju samostalna nacrtana stanja aviona (vlasnik, 2026-11-29). Slojevi su ograničeni originalnom providnošću i keširaju se jednom po fazi, pa silueta, razmera i sudar ostaju isti. Dim živog aviona crta se iza trupa. Provera u browseru za Spitfire, Hurricane, Breguet, Yak i kataloški Il-2 potvrđuje rast oštećenja bez promene alfa siluete; vlasnikov pregled nove dorade sledi.

**Vis — prihvaćeno more i metak (vlasnik, 2026-11-29).** Ostaje [nova pixel-art morska pozadina](../assets/images/background/vis-ocean-redraw.webp), dve iste pločice 640 × 720 u slici 640 × 1440; [izvor, priprema i odluka vlasnika](../assets/images/sources/background/vis-ocean-redraw/generation.json). Igračev metak ostaje izvorna nacrtana [slika zrna](../assets/images/game-ready/projektili/granata.webp) u veličini 16 × 4 px, gotovo crna pomoću `brightness(0.12)` u [prikazu metka](../core/actor/projectiles/BulletSprite.js), a ne crni pravougaoni trag.

| Grupa | Podaci i pregled |
|---|---|
| Batina | [slojevi](../assets/images/background/batina-1944/layout.json) |
| Do Trsta | [Slojeviti pejzaž](../scenes/to-trieste/Route.js), prema [izboru vlasnika](KONTEKST.md#to-trieste); ranije slikane panorame nisu uključene u igru. |

Za Batinu je izabrana slojevita osnova sa pokretnim oblacima; ljudi, civili i platnena zastava ostaju isključeni. Obrisane alternative ne vraćati. Ostale prihvaćene izbore vodi [kontekst igara](KONTEKST.md#potvrđena-grupa-pozadina-za-ustanak-i-tenkiće).

## Ratweek — teren iz vazduha

[Tekstura doline](../assets/images/textures/terrain/ratweek-dolina.webp) prikazuje parcele, redove useva, međe, zemljane puteve i šumarake na padinama. Poprečne ulice prate prolaze koje raspored kuća već ostavlja u oba naselja. Oko reke ostaje priobalje, a preko polja prati se postojeća pruga. [Izvor i postupak izrade](../assets/images/sources/ratweek-dolina/source.json).

Cela deonica deli jednu sliku od 384 × 2048 i postojeći materijal tla. Susedni segmenti koriste iste koordinatne linije. Lossless WebP ima oko 418 kB, odnosno oko 4 MiB dekodirano sa mip nivoima. Pri izvozu se susedni pikseli usrednjavaju da uski putevi ostanu vidljivi. Teren pri umanjivanju uzorkuje jedan mip nivo. Jele dele geometriju i crtaju se u četiri grupe po deonici. [Prikaz terena](../scenes/ratweek/landscape.js).

## Zasebni rekviziti bojišta

Olupine, poginuli i krv su opcioni odvojeni resursi, bez sudara i borbene logike. Poginuli namerno ostaju nepomični; krv se crta ispod tela, a zaklanjanje prati položaj u prizoru. Uniforma, pogled i oprema moraju odgovarati bojištu.

Agent bira i ugrađuje raspored prema sceni, uz očuvanje čitljivosti borbe; alat za postavljanje nije obaveza vlasnika.

## Održavanje

[Indeks arta](../assets/images/sprite-index.json) obnavlja [skripta](../scripts/index-sprite-art.py) iz direktno povezanih resursa i opisa `sprites.json` u ovom dokumentu. Indeks meri datoteke i kadrove; hash, različiti kadrovi i broj slika ne dokazuju kvalitet, prirodan pokret ili prihvatanje.

Stvarne mere i ponašanje održavaju se u metapodacima i kodu, potvrđene odluke u kontekstu, otvoreni poslovi u planu, a izvršene provere u TESTING. Ne čuvati dnevnik dorada, opise već ugrađenih vizuelnih scena ni kopije tih podataka u ovom dokumentu.

## AR-P21 — tkanina 3D strelca

[Strelac](http://localhost:8080/pages/catalog.html#drugi-svetski-rat-3d/nemacki-vojnik-3d/pixel-art) ima generisanu mirniju jednobojnu tkaninu; priprema štiti svaki piksel van originalne maske vune, uključujući lice i kožnu opremu. Ovo je jedina Pixel art varijacija strelca, zadržana po nalogu vlasnika; prethodna Pixel art varijacija je uklonjena. Osnovni izgled i igre ostaju dostupni. Proba poljske uniforme mitraljesca je uklonjena po nalogu vlasnika jer je uklonjeno previše oznaka; nije prihvaćen istorijski izgled.

[Priprema](../scripts/prepare-german-field-uniforms.py), [UV zaštita i poreklo](../assets/images/sources/nemci/german-soldier-pixel-art/field-uniform-generation.json) i [pregled](../assets/images/sources/nemci/uniform-audit-2026-11-29/review.json). [Offline poređenje strelca iz tri ugla](../assets/images/sources/nemci/uniform-audit-2026-11-29/3d-uniform-comparison.jpg) prikazuje stvarni model bez dinamičkih senki. Geometrija, kostur, animacije, oružje i broj materijalnih grupa ostaju isti: 7.436 trouglova i jedan materijal. Istorijske nepoznanice ostaju u planu.

Bočni strelac `advance-strelac`, 2026-11-29: postojeći pikseli glave i šlema tehnički smanjeni na 86% oko vrata u svih 52 kadra, prema poređenju sa ostalim bočnim vojnicima. Ovo je korekcija razmere delova postojećeg crteža, ne novo crtanje lica. Ćelija 224 × 192, razmak 4 px i sidrište [80,176] ostaju isti; stvarna stojeća figura sada je 155 px. [Mere i maske](../assets/images/sources/nemci/advance-strelac/head-proportions.json) i [ponovljiva priprema](../assets/images/sources/nemci/advance-strelac/prepare.py) štite sve piksele van glave i čuvaju stari atlas kao izvor. Katalog i igra koriste isti korigovani atlas.

Frontalni četnik (`cetnik-u-rovu`) precrtan je 2026-11-29 sa normalnim odraslim proporcijama, jasnim licem i kratkom tamnom bradom. [Poreklo i promptovi](../assets/images/sources/cetnici/frontalni-strelac/generation.json), [istorijska fotografija i ograničenja](references/ww2-yu/cetnicke-uniforme/README.md) i [priprema](../assets/images/sources/cetnici/frontalni-strelac/prepare.py). Cela figura zadržava 180 px, ćeliju 208 × 188 i sidrište [104,186], uz novi razmak 4 px; atlas je 1512 × 196. Tri gornja prikaza za zaklon imaju ćelije 64 × 72, isti razmak i atlas 216 × 320. Pucanj crta prikaz na izmerenim ustima cevi, a pad zadržava nacrtani trag pogotka. Katalog i igre dele iste atlase.

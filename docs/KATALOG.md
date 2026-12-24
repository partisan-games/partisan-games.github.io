# Katalog

[pages/katalog.html](../pages/katalog.html) je vlasnikov katalog aktera: svaki igrač, neprijatelj i predmet može se pojedinačno pregledati i isprobati na praznoj pozornici. Otvara se na istom serveru kao igre; nije deo igre, pa ne troši novčiće i nije u meniju. Njegove kontrole bira agent, a vlasnik ih pregleda ([pravilo](UI.md#odobravanje-ui-elemenata)). Pravila samih blokova su u [arhitekturi](ARHITEKTURA.md#gradivni-blokovi).

Katalog je za predmete i aktere, ne za scene: pozornica prikazuje jednog aktera, a protivnika ili metu zamenjuje nevidljivi zamenik, kao lovcu Bf 109 zamenik bombardera. Više aktera koji deluju jedan na drugog uvodi se tek ako vlasnik to zatraži. U katalogu su samo akteri iz Drugog svetskog rata; drugi, kao Humvee i lopta avatara, nisu ni kad ih igre koriste. Akter koga igra vozi kroz fiziku prikazuje se izgledom i animacijama, bez fizike.

Spisak kataloga dolazi iz malog [indeksa](../catalog/storyIndex.json) sa adresom, nazivom, grupom i izborima svake priče i mestom njenog koda; kod priče i njena pozornica učitavaju se tek kad se priča otvori. Indeks piše `npm run catalog-index` iz [priča](../catalog/stories/index.js), a unit test pada dok zaostaje.

Katalog i enciklopedija koriste istu oznaku `outOfWar` iz [podataka o ratištu](STATISTIKE.md#mašine) i iz prikaza izostavljaju tako označene modele (vlasnik).

Iz projekta se uklanjaju modeli i pripadajući resursi za tipove koji se vode kao odsutni sa jugoslovenskog ratišta. Sporni i nepotvrđeni tipovi ostaju u projektu sa zabeleženim istorijskim statusom (vlasnik).

Predlažemo samo 3D modele dostupne za preuzimanje sa najviše 100.000 poligona (vlasnik). Pre predloga proveravamo da li se tip vozila već vodi u enciklopediji. Ako zapis nedostaje, prvo ga dodajemo sa izvorom i statusom prisustva na ratištu (vlasnik).

## Pominjanje likova u razgovoru

Kad agent pominje konkretnog lika, uz ime daje klikabilan link do njegove stavke u katalogu. Pravilo važi i za najavu sledećeg posla, poređenje i izveštaj o doradi. Link vodi na vlasnikov server, `http://localhost:8080` (`npm start`), a adresu stavke računa `addressOf` iz [catalog.js](../catalog/catalog.js), nikad napamet: podgrupa sa bar pet stavki, kao Tenkovi ili Oklopna vozila, zamenjuje svoju sekciju, pa je adresa `#3d/oklopna-vozila/oklopna-kola/ba-64`, a ne `#3d/vozila/oklopna-vozila/ba-64`. Adrese daje `npm run catalog-address -- <deo imena>`.

## Uklanjanje varijacije modela

Kada vlasnik zatraži uklanjanje varijacije, ukloni njen izbor iz podataka aktera. Kada ostane jedan izgled, upiši ga kao osnovni fajl i ukloni suvišan spisak varijacija. Pri tome poveži preostale spoljne WebP fajlove kroz osnovni GLB; uklanjanje varijacije ne ugrađuje slike u GLB. Proveri potrošače stare putanje i ukloni njene zasebne oznake tek kada ih više niko ne koristi.

Zajednički GLB ostaje dok ga koristi preostali izgled. Uklanjaju se slike koje više nijedan izgled ne koristi i eventualna suvišna kopija iste geometrije, posle provere potrošača. Uklonjeni resurs se ne vraća, nego se prepravlja postojeći, prema [pravilu čuvanja resursa](ART.md#samo-ono-sto-se-ucitava); kopija GLB-a nije arhiva stare teksture.

Posle uklanjanja izgleda obnovi spremnost preko `npm run models` i proveri da se osnovna adresa kataloga otvara bez uklonjenog izbora. Primeri su [Sherman M4](../pages/katalog.html#3d/sherman-m4) i [T-34](../pages/katalog.html#3d/t-34).

## Ništa mimo kataloga

Što nije u katalogu ne sme biti u igri: to je sveto pravilo (vlasnik). Igra ne prikazuje i ne preuzima ništa što katalog ne pokazuje. Slika koju nijedan izgled u katalogu ne prikazuje, kao izvorna slika modela preko koje svaki izgled crta svoju, ne učitava se (`missingPictures` modela) i briše se; [`npm run unseen-pictures`](TESTING.md) nalazi takve slike u igrama. Takav nalaz se ispravlja bez pitanja vlasnika, jer pravilo već odlučuje; ugrađena slika GLB-a pokazuje na sliku koju igra prikazuje. Sliku u `missingPictures` mora prekriti i izgled koji igra traži bez izbora opcija, jer opcija sa `wear` (lice, kapa) ne važi dok se ne izabere; inače materijal ostaje crn. Test prekrivanja zato proverava i izgled bez izbora.

Dodatak koji igra ne prikazuje preskače se pre konstrukcije, ne pravi se pa skida. [dressWithoutAccessories](../core3d/actor/characters/accessories.js) ograničava izostavljanje na jedan prolaz oblačenja, pa izostavljeni model ne mora da se učitava, dok isti lik u katalogu i dalje može da ga nosi.

## 2D katalog kao bazen predmeta

2D katalog je bazen kompletnih predmeta sa standardnim stanjima, zajednički za sve igre; cilj je da svi vojnici postanu [kompletni likovi](ART.md#kompletan-lik-i-pogledi). Svaki predmet mora moći da uđe u svaku igru svog pogleda, na primer svaki vojnik spreda i u Neretvu i u Otpisane: igre uzimaju isto telo, prikaz i atlas kao katalog, a dodaju samo upravljač i scenografiju (otvor rova ili prozora). Pogled se čita iz atlasa (`art.view`, odnosno `artViews`), ne iz igre ili imena fajla.

Isti vojnik sa oba borbena pogleda ima jednu stavku direktno na vrhu svoje frakcije i izbor „Pogled: Bočno / Spreda”, koji čuva veličinu figure i kadriranje. Partizani su frakcija igrača: bočni prikaz im je dovoljan i stoje direktno u frakciji, bez podnaslova „Bočno”. Kod neprijatelja podgrupe „Bočno” i „Spreda” služe likovima sa jednim borbenim pogledom. Avioni su grupisani bočno i odozgo; vozila se ne grupišu po pogledu.

## Stavke kataloga i varijante

- **Jedan tip i model vozila je jedna stavka.** Mali čamac, patrolni brod, desantna teglenica i različiti modeli tenkova imaju zasebne stavke, i kad koriste istu klasu; različiti modeli se ne skrivaju pod „Varijacije”. Svaki 3D model je zasebna stavka, i drugi model istog tipa, kao lakši ili detaljniji, i nikad se dva modela ne spajaju u jednu stavku kao njeni izgledi; različiti izvorni modeli koriste čist naziv i redne brojeve (`ba-20`, `ba-20-2`), a dodatno napravljena lowpoly kopija dobija naziv sa `lowpoly`, ID, adresu i fasciklu sa `-lowpoly` (`horch-108-lowpoly`, „Horch 108 lowpoly”); izvorni model zadržava ime, adresu i fasciklu (`horch-108`, „Horch 108”); varijacije su samo izgledi jednog modela (vlasnik; [bazen vozila](../data/ww2Vehicles.json)). Za prikaz model mora da ispuni kriterijum ratišta i da bude dovoljno lagan za pozornicu kataloga (vlasnik).
- **Jedan vojnik ima jedno mesto.** Isti lik sa svojim licem ostaje jedna stavka, a različiti ljudi zasebne, i kad dele 3D model tela. Izuzetak su stavke koje je vlasnik spojio u jednu sa izborom „Lik”, kao [italijanski vojnik](../pages/katalog.html#3d/vojnik) i Radnik sa licima Brke i logoraša (vlasnik). Lik menja samo lice, ne visinu modela (vlasnik). Isti akter okrenut na drugu stranu nije posebna stavka.
- **Jedan model je jedna stavka, ma koliko igara ga koristi.** Igra koja upotrebi postojeći model, i kad ga obavija svojim telom, fizikom ili podacima o mecima, ne dodaje novu stavku pod drugim imenom, nego se upisuje u igre postojeće (`game`); pre dodavanja stavke proveri da li njen model već ima stavku (vlasnik).
- **Katalog ne prikazuje scene borbe** (vlasnik): stavka je model sa svojim izgledima, oružjem i pokretima, a ne prizor iz nivoa, kao vojnik iza zaklona koji puca na nevidljivu metu ili bombaš koji gađa vagon koji prolazi.
- **Izgled i oružje su izbori unutar stavke.** Boje, oznake, odeća i lik biraju se kroz „Varijacije”; ime varijacije opisuje samo odeću ili lik. Oružje nije varijacija: akter sa više oružja ima odeljak „Oružje” koji radi sa svakom varijacijom, kao [Radnik](../pages/katalog.html#3d/radnik) ili Sava. Svaki partizan i nemački vojnik nudi paket oružja svoje vojske iz [weaponPackages](../core3d/actor/derived/ww2/weaponPackages.js), svoje oružje prvo. Akter sa jednim izgledom nema odeljak varijacija. Boja vozila iz [bazena](../data/ww2Vehicles.json) na istoj geometriji je izgled sa `materials` (boja ili WebP slika po imenu materijala), ne kopija GLB fajla. Drugačija mreža, uključujući lowpoly ili detaljniju kopiju istog vozila, dobija zasebnu stavku i unos u bazenu prema pravilu iznad. Svaki 3D vojnik ima i izbor „Bez oružja” (vlasnik): tada stoji, hoda i trči bez oružja, u zajedničkim pokretima vojnika koje igre ne učitavaju; vojnik sa jednim oružjem ga ima pod imenom tog oružja. Zajednički kod nije osnov da se različiti akteri spoje kroz izgled.
- **Posada je dodatak oružja, ne varijacija** (vlasnik): top ili minobacač je jedan akter, a posada se stavlja i skida u „Dodacima”; dve posade istog oružja, kao partizanska i nemačka kod [Poljskog topa](../pages/katalog.html#3d/poljski-top), međusobno se isključuju ([objects3d.js](../catalog/stories/objects3d.js)).
- **Dodaci se stavljaju i skidaju.** Ono što lik nosi preko odeće, kao ranac, kapa, futrola, torba ili ćebe, bira se u odeljku „Dodaci”. Šubara i šajkača [lakog četničkog strelca](../pages/katalog.html#3d/vojnici/cetnici/cetnik-lowpoly) kače se na isto telo i međusobno se isključuju. Svaka bomba za kaišem stavlja se i pozicionira posebno ([accessories.js](../core3d/actor/characters/accessories.js)). Svaki partizan nudi paket dodataka iz [accessoryPackages](../core3d/actor/derived/ww2/accessoryPackages.js), a ono što nosi na svoj način stoji umesto dodatka iz paketa. Futrola se nudi liku koji je već nema na modelu. Igra liku daje dodatke koje u nivou nosi.
- **Kapa je dodatak samo kad se skida.** Kapa koja je dodatak, kao partizanska kod partizanki, Peka i Tita kao komandanta, nosi se podrazumevano, stoji u „Dodacima” i ima pozicioniranje. Kapa modelovana nad odsečenim vrhom glave (Koča, Sava, Nikoletina, Titova maršalska) deo je modela i nije na spisku (vlasnik). Radnikova kapa je zaseban komad modela nad glavom, pa se izdvaja na kost glave ([ownCap](../catalog/ownCap.js)) i skida kao dodatak; dodatak koji pristaje samo nekim izgledima kaže to kroz `fits`.
- **Igre nose podrazumevani izgled.** Igra koja liku daje svoj izgled koristi njega; inače lik nosi podrazumevani, prvi izgled svoje stavke u katalogu, koji postavlja vlasnik. Kad se varijacija ukloni iz kataloga, igra koja je i dalje traži dobija podrazumevanu varijaciju, po zajedničkom pravilu u [withDefaultLook](../core/actor/withDefaultLook.js) (vlasnik). Izgledi lika žive u [knjizi izgleda](../core3d/actor/looks/lookBook.js) (prvi je podrazumevani), a katalog i igre ih čitaju odatle; nalog „postavi podrazumevanu varijaciju” menja redosled tamo, nikad samo u katalogu (vlasnik). Nivo koji liku izričito bira drugi izgled stavlja ga umesto podrazumevanog, na odeću samog modela, ne preko podrazumevanog.
- **Nazivi su kratki,** najviše dve reči ili oznaka modela, bez prefiksa frakcije unutar njene sekcije („Zastavnik”, ne „Partizanski zastavnik”). Ime vojnika je rod iz uniforme i uloga iz oružja („Pešadijski strelac”, „SS strelac”), po standardnoj srpskohrvatskoj vojnoj terminologiji (vojnik sa automatom ili mitraljezom je mitraljezac, sa puškomitraljezom puškomitraljezac; „automatičar” nije standardan izraz), i ne menja se kad stigne drugi vojnik iste uloge. Kad se rod i uloga poklope u istoj frakciji i dimenziji, dodaje se vidljiva oprema u zagradi („Pešadijski strelac (ranac)”). Ime ne opisuje mesto iz jedne igre („ulični”, „zaklonjeni”); redni broj samo kad je neophodan. Svaki vojnik ima frakciju; grupe „Ostali” nema.
- **Sekcije služe snalaženju,** nezavisno od organizacije klasa i datoteka.
- **Kandidati** mogu biti u katalogu pre izbora za nivo; panel ih označava kao kandidate, a uvrštavanje u katalog nije dozvola za dodavanje u nivo. Sezonska namena vidi se u imenu izgleda, kao „Zimska”.
- **Scenografija** je složena po vrsti predmeta, ne po igrama: svaka nova ili precrtana zgrada i rekvizit dobija stavku pod **Scenografijom**, sa istim crtežom kao u igri ([priče](../catalog/stories/scenery.js)). Scenografija nema stanja; hladna olupina je stanje `wreck` u priči svog vozila. Morska mina je prepreka, bez stavke.

### Lakši model prvo u katalog

Svaka zasebna lakša 3D mreža mora imati svoju dostupnu stavku u katalogu pre nego što je bilo koji nivo koristi (vlasnik). Pravilo važi i za model koji se koristi na svim udaljenostima i za model koji se prikazuje samo izdaleka. Kad lakša mreža potpuno zameni postojeći model u istom fajlu, postojeća stavka mora prikazivati tu mrežu pre uvođenja u nivo.

Mobilni GLB sa istom mrežom i manjim teksturama pripada istoj stavci.

1. Smesti mrežu po [pravilu za zasebnu stavku](#stavke-kataloga-i-varijante). Definiši model jednom u zajedničkim podacima. Katalog i nivo koriste taj opis i isti fajl.
2. Dodaj stavku i obnovi indeks komandom `npm run catalog-index` kad se menja registracija. Nađi adresu komandom `npm run catalog-address -- <naziv>`. Probom potvrdi učitani fajl, položaj, pokretne delove i oznake. Ako fajl ima zapis u [modelReadiness.json](../data/modelReadiness.json), uskladi broj trouglova sa završnom mrežom zbog kataloških filtera.
3. Tek posle provere poveži model sa nivoom. Ako se zamenjuje fajl na postojećoj putanji, novu mrežu prvo proveri u katalogu kao sadržaj te putanje u lokalnoj probi. Posle zamene potvrdi da katalog i nivo učitavaju isti završni fajl, i posle izbora vozila ili aviona kada se model tada učitava. Za model za daljinu proveri oba prikaza oko praga prelaza. Ako provera u igri ne prođe, zadrži važeći resurs nivoa. Zasebno registrovan kandidat ostaje u katalogu dok se prikaz ili veza ne isprave.

Primer je [Kukuruz](../pages/katalog.html#3d/kukuruz), čiju mrežu katalog i Rajlovac uzimaju iz [zajedničkog opisa](../core3d/actor/buildings/Rural.js).

Za nove i zamenjene 3D modele koji idu u nivo upiši `catalogId` u zajednički opis modela. Kataloška stavka navodi isti opis kao `model` i iz njega učitava mrežu. Posle `npm run catalog-index`, `requestModel()` lokalno proverava da stavka postoji i prikazuje isti fajl. Postojeći modeli prelaze na ovaj ugovor pri sledećoj izmeni. Animacije, kolizioni oblici i sastavni delovi modela koriste svoj postojeći način učitavanja.

## Upotreba

Svi tenkovi u katalogu koriste [jedan kontroler](../catalog/tankPlayerControls.js), nezavisno od toga da li dolaze iz bazena modela ili igre (vlasnik). Strelice, a na ekranu na dodir džojstik, okreću kupolu levo/desno i podižu ili spuštaju cev; WASD vozi i okreće trup, a pucaju Space i, na dodir, dugme. Q/E ostaju prečice za kupolu. [Zajedničko pomeranje kupole](../catalog/turretKeys.js) poštuje granice okretanja i elevacije svakog modela. Strelice ne pokreću trup, a WASD ne pomera kupolu i cev. Otpuštanje WASD zaustavlja ručnu vožnju, dok `MOVE` ostaje automatski pregled pokreta. Olupina ne reaguje na komande. Promena izgleda i Reset uklanjaju prethodni unos da se komande ne udvostruče.

- **Lični izgled dodatka** pravi sam dodatak pri svakom stavljanju, kao kapa sa krstom kroz [PartisanCap](../core3d/actor/derived/ww2/PartisanCap.js). Samo zamena mape kroz izgled tela nije dovoljna: treba sačuvati varijantu i oznaku dodatka pri promeni izgleda, podešavanju, skidanju i vraćanju.
- **Stablo** levo je sklopivo: **2D / 3D → vrsta → podvrsta**. Sklapaju se prva tri nivoa (dimenzija, sekcija i njene grupe, kao vojske); dublji, kao pogled, imaju stalno vidljiv naslov. 2D i 3D imaju iste nazive sekcija i grupa u istom [redosledu](../catalog/catalog.js) (Vojnici, Tenkovi, Vozila, Avioni, Brodovi, Artiljerija, Scenografija); nova grupa dobija postojeći naziv ili mesto u tom spisku.
- **Otvaranje grupa.** Grupe rade mišem i tastaturom i ništa se ne pamti posle stranice: svaki ulazak počinje zatvoren, a bez adrese otvara prvu stavku spiska. Direktan link otvara grupe izabranog aktera.
- **Pretraga** po nazivu, igri ili izgledu otvara put do rezultata i skriva prazne grupe; brisanje pretrage vraća grupe kako su bile otvorene rukom.
- **Filteri** se otvaraju ikonicom u desnom uglu polja pretrage, koja svetli dok je neki uključen (vlasnik). Opseg poligona broji trouglove i ima dve pomerljive granice i polja za precizan unos; početni opseg obuhvata ceo katalog, do najvećeg izmerenog modela (vlasnik). Sužen opseg uključuje obe granice i ostavlja samo izmerene 3D modele. „Game-ready” bira da, ne ili svi (podrazumevano svi; vlasnik), po blažim uslovima za neprijatelja (`enemyReady`). Bar jedan isti fajl stavke mora prolaziti sve uključene filtere; podatke čitaju iz [modelReadiness.json](../data/modelReadiness.json). Opseg važi za svaku 3D stavku: stavka bez merenja vozila nosi najmanji broj trouglova koje pozornica pokazuje u bilo kom njenom izgledu, iz [catalogTriangles.json](../data/catalogTriangles.json), koji osvežava `npm run catalog-triangles` posle nove ili izmenjene 3D stavke. Ceo opseg uz „svi” zadržava i 2D stavke i one bez merenja.
- **Adresa** priče je njeno mesto u stablu i naziv, malim slovima bez dijakritika, reči spojene crticom: `#3d/vojnici/nemci/pesadijski-strelac`. Varijacije nemaju adresu: izgled, oružje, lice i mirovanje biraju se na prikazanoj stavci, pamte se dok je katalog otvoren, a stari prikaz ostaje na ekranu dok se novi ne napravi. Stariji link sa nazivom izgleda i oružja posle stavke otvara taj izbor i skraćuje se na adresu stavke. Promena naziva menja adresu. Dve priče ili dva izgleda sa istom adresom ruše izgradnju kataloga.
- **Kratka adresa** je dimenzija i naziv, bez grupa: `#3d/su-76`. Katalog je otvara i zamenjuje punom, a podaci, male slike enciklopedije i dokumenti čuvaju nju, pa preimenovanje grupe ili kategorije ne kvari nijedan link (vlasnik). Važi dok nijedna druga priča iste dimenzije nema isti naziv; inače se čuva puna adresa, kako je daje `lastingAddressOf`.
- **Panel** desno ima isti raspored za svaku stavku, po [standardu panela](#panel).
- **Upravljanje.** Akter kojim igrač upravlja u svojoj igri vodi se istim kontrolama igre, tastaturom i, na ekranu na dodir, džojstikom i dugmadima ([kontrole igrača](../catalog/playerControls.js), [rasporedi unosa](../core/io/inputLayouts.js)); panel tada nema dugmad koja ponavljaju kontrole, već samo ono što kontrole ne mogu, kao meta ili sletanje. Svaki drugi akter dobija [standardne kontrole](../catalog/standardControls.js): hod i okret gde može, cev gore-dole tasterima ↑ i ↓, napad tasterom igre; džojstik na ekranu na dodir uvek ima sva četiri smera. Posebnih probnih komandi nema. Tasteri koje niko ne drži ne menjaju stanje koje je postavilo dugme panela. Svako dugme stanja i radnje svakog aktera pritiska [test](../tests/unit/catalog/catalogButtons.test.js) na isti način kao panel ([pressButton](../catalog/pressButton.js)), uz upaljene kontrole kataloga: stanje mora da ostane, a radnja mora da promeni aktera, i dugme ostaje pritisnuto dok traje ono što je pokrenulo ([isPressed](../catalog/pressButton.js)) (vlasnik).
- **Sredina i kamera.** Svaka priča stavlja blok na sredinu pozornice. „Prati kamerom” je uključeno pri otvaranju i resetu svakog aktera, na jednom mestu u [main.js](../catalog/main.js).
- **Reset** ponovo pravi priču, isto kao klik na nju u spisku: vraća mrtav blok, onaj koji je odleteo ili se odvezao, i kadrira početni položaj. Promena izgleda, oružja i strane zadržava ugao i zum kamere.

<a id="panel"></a>
## Panel

Panel je isti za sve stavke kataloga i ovo je jedino mesto njegovih pravila (vlasnik). Pojedinačna priča ne uvodi svoje nazive, odeljke, liste ni redosled: nazive odeljaka određuje samo prozor (vlasnik); nov element UI-ja dolazi samo uz odobrenje vlasnika i upisuje se ovde. Izmena panela koju vlasnik naloži važi za sve stavke odjednom. Crta ga [main.js](../catalog/main.js), stil je u [katalog.html](../pages/katalog.html).

Odeljci, odozgo, a bitno ide pre ukrasa (vlasnik):

| Odeljak | Sadržaj |
|---|---|
| Naslov | Ime stavke, dugmad +, − i 1:1 za zum; ispod putanja fajla arta bez početnog `assets/` i bez imena fajla kad je ono samo `model.*`, koja klikom kopira punu putanju, a desno u istom redu broj trouglova svih vidljivih delova modela, bez oznake. |
| Varijacije (kod 2D vojnika sa dva pogleda „Pogled”) | Dugme za svaku varijaciju, pritisnuto izabrano; ispod padajuće liste izbora koji važe za svaku varijaciju, uvek ovim redom: „Oznake”, pa „Lik”. Zatvorena lista pokazuje svoje ime, otvorena izbore sa kružićem, punim kod izabranog. |
| Oružje | Padajuća lista oružja, na vrhu „Bez oružja”; prikaz menja samo lika, scena i pogled ostaju. Ispod preklopni deo „Pozicioniranje” puške u šakama, koga nema bez oružja. |
| Dodaci | Padajuća lista „Dodaj…” sa dodacima koje lik ne nosi, pa pritisnuto dugme za svaki koji nosi, koje ga skida; izbor ostaje dok je katalog otvoren. Ispod preklopni deo „Pozicioniranje” za dodatke koje nosi. |
| Nijansa | Lista kod „Jela low poly”: izvorne boje, tamna, svetla, žućkasta i plavičasta, sa krajeva i iz sredine raspona nijansi kojima Oštrelj boji svoje jele ([Tree.js](../core3d/actor/nature/Tree.js)). |
| Strana | „Nalevo”, „Nadesno”. |
| Stanja i radnje | Stanja, radnje i animacije 3D modela po [standardnom redosledu](../catalog/stateOrder.js), `hit` ispred `dead`, „Reset” na kraju. |
| Pucanje | Pucanja pod svojim imenima (`down`, `drop`, `behind`). |
| Animacija | Brzine i „Prati kamerom”. |
| Zdravlje | Traka zdravlja. |
| Info | Preklopni deo, otvoren na početku. Svako vozilo, avion, brod, top i oružje otvara ga rečenicom o tome šta je (vlasnik; [test](../tests/unit/catalog/catalogInfo.test.js)), vojnici imaju uniformu, a scenografija ga ne traži: kod svakog 3D objekta obavezno prvo „Visina”, izmerena na modelu kakav stoji u igri (kod lika samo telo, bez opreme), a kad je poza menja, iza nje nominalna visina modela, „1,76 m (nom. 1,80)”, pa performanse i [uniforma](#uniforma-i-pripadnost). |

- **Preklopni deo unutar odeljka** („Pozicioniranje”) otvara se u njemu, bez svog okvira i razmaka (vlasnik). Lista delova u njemu postoji samo kad ih ima više od jednog. Ispod klizača dole levo je dugme „Vrati sve”, koje sve klizače dela vraća na početak, a dole desno „Kopiraj”. Preklopni delovi ostaju otvoreni ili zatvoreni kako ih je gledalac ostavio dok je katalog otvoren.
- **Bez opisa.** Panel nema pasuse sa opisima: ime stavke navodi model, kao „B-24 Liberator”.
- **Bez dupliranja kontrola.** Akter kojim igrač upravlja nema dugmad koja ponavljaju njegove [kontrole](#upotreba).

## Pozornica

[Stage2D](../catalog/Stage2D.js) je prazna 2D scena: nebo, tlo, kamera i nevidljivi zamenik igrača (`stage.target`), koga prate blokovi koji lete ili voze za igračem. Zamenik prima pogotke, ali ne strada; razmera dolazi iz priče.

[Stage3D](../catalog/Stage3D.js) je prazna 3D scena: svetlo, pod i kamera koja se okreće oko sredine prevlačenjem mišem ili dva prsta na touchpadu, a zumira širenjem prstiju. Promena izgleda i animacije ne resetuje ugao. Ljudi, vozila, železnička vozila, topovi, lovci i bombarderi kadriraju se po zajedničkom okviru svoje vrste iz [razmera](../catalog/scales.js), sa iste udaljenosti i od tla na kom stoje, ljudi bez obzira na oružje, pa manji izgleda manje i mogu da se porede. Lovci obuhvataju i jurišnike i laku avijaciju, a bombarderi i obrušavajuće bombardere i Ju 52. Vozovi i ostali blokovi ispunjavaju pogled, jer se previše razlikuju po veličini; 2D blokovi se porede i bez toga, jer ih priče istog pogleda crtaju u istoj razmeri.

## Dodavanje priče

Priče su u [catalog/stories](../catalog/stories/), po datoteka za igru, a [index.js](../catalog/stories/index.js) ih raspoređuje po vrstama. Priča ne uvozi scene igara: pravi samo objekat koji igre koriste. Oblik je `{ id, name, game, block, create(stage) }`: `block` je modul bloka, a `create` pravi blok, stavlja ga na pozornicu i vraća ga; za čisto telo stavlja telo i prikaz, a vraća telo, kao u [pričama tenkova](../catalog/stories/syrmianFront.js). 3D priča navodi `stage`, a njen `create` je asinhron jer učitava modele.

- **Mesto u stablu:** vojnik stoji u frakciji vojske svoje uniforme (`army`); ostali i vojnik bez uniforme navode `catalogGroup`, niz grupa unutar dimenzije. Vojnik bez ijednog od njih ruši izgradnju kataloga. Drumsko vozilo stoji kao u enciklopediji: na stranici, pa u sekciji svoje kategorije (`catalogGroup` iz [spiska kategorija](../data/vehicleCategories.json), koji čitaju i provera spremnosti, statistika modela i enciklopedija); vozilo na drugom hodnom delu od svoje kategorije, kao polugusenični kamion, to navodi u `drive` (vlasnik). Ostalo navodi svoju vrstu (`subgroup`: Vozovi…); kad se skupi dovoljno vozila iste vrste, ona dobijaju svoju sekciju pored Vozila, a ne podgrupu, da stablo ostane plitko ([`withSubgroups`](../catalog/catalog.js)) (vlasnik). U grupi partizanke stoje posle partizana, odvojene linijom, bez svoje podgrupe (`woman`). Ravna slika na `Stage3D` navodi `dimension: '2d'`, jer vrsta arta nije vrsta pozornice.
- **Modeli:** [catalogEntries](../catalog/stories/catalogEntries.js) izdvaja modele sa zajedničkom fabrikom (`modelIds`). Nova klasa ne dodaje automatski stavku: autor dodaje svaki njen tip, model i ulogu.
- **Strana i izgled:** bočna priča navodi `way` (1 desno, -1 levo), stranu na koju akter gleda u svojoj igri, a `create(stage, way, look, weapon)` pravi telo okrenuto na izabranu stranu, u izabranom izgledu (`looks`: `id`, ime, vrednost) i sa izabranim oružjem (`weapons`). Prikaz sam ogleda sliku po pravcu tela. Izbor koji važi za svaki izgled, kao jedinica i lice vojnika, je padajuća lista u sekciji izgleda (`lookOptions`: `id`, ime po [standardu panela](#panel) i izbori sa vrednošću i izmenom `uniform` za Info); `create` dobija izabrane vrednosti kao peti argument, a bez njega uzima prve. Dodaci lika su `accessories`, a delovi podešavanja (`tuning`) sa `accessory` pripadaju svom dodatku, ostali puški.
- Blok koji ne može da se napravi samo sa opcijama pozornice još nije nezavisan; prvo se refaktoriše po [pravilima](ARHITEKTURA.md#gradivni-blokovi). Svaka dopuna arta dostupna je u priči aktera, sa istim objektom i artom kao u igri ([završetak posla](ART.md#završetak-posla)).

Panel čita blok:

- `states`, `state` i `setState(name)` daju dugmad stanja, prema [standardnim stanjima](ARHITEKTURA.md#standardna-stanja-aktera). Svako stanje se uključuje direktno, mimo toka igre: ono što mu treba postavlja pri ulasku (lovac u `extend` sam bira tačku ispred sebe), inače dugme ruši blok.
- **Isti redosled za sve.** Dugmad stanja, radnji (`acts`) i `hit` stoje po [standardnom redosledu](../catalog/stateOrder.js): mirovanje, kretanje, stav, priprema, napad, pogodak i kraj; složeno ime stoji odmah iza svog poslednjeg dela (`crouchAttack` iza `attack`, `aimWalk` iza `walk`), a sopstveno ime bloka pre `hit`.
- **Jedna radnja ima jedno dugme.** Kad je `attack` jedini napad, nema dodatnog `straight`; kod više napada posebna dugmad zamenjuju opšti napad, a dupli napad iz animacija se skriva.
- **Borbeno telo je obavezno.** Katalog služi da se isprobaju likovi igara, pa je svaki 2D vojnik, vozilo, avion, brod i artiljerija pravo telo iz igre sa zdravljem i `takeHit`, nikad samo slika ili plejer klipova ([pravilo](../catalog/combatBody.js), [provera](../tests/unit/catalog/catalogStories.test.js)). Klipovi stava, kao `crouchAttack`, vide se kroz stav i stanje tela, ne kao posebna dugmad.
- `health` (`current`, `maximum`) i `takeHit(damage)` daju dugme `hit`, koje skida deo zdravlja, i traku zdravlja; skala je zajednička sa igrama ([durability](../core/gameplay/durability.js)).
- `shots` (tačka za svako pucanje), `forward` i `aimAt(point)` daju dugmad pucanja: dugme nanišani blok i stavi ga u `attack`. Pucanje sa `automatic`, kao zadnji strelac Poteza, samo nanišani, jer to oružje puca samo.
- `physical` ([modelStatistics](../data/modelStatistics.json)) daje stvarnu masu, brzinu i naoružanje ispod trake zdravlja, uz `health.maximum` i `performance.bombs`; odnosi balansa (`speed`, `firepower`) se ne prikazuju, a vrednost koje nema u izvorima se izostavlja.
- Letelica u `idle` leti u mestu (priča joj svakog kadra vraća položaj), a u `move` preleće pozornicu; nevidljiva meta stoji ispred nje.
- **Rafal** automatskog oružja traje dovoljno za pregled ponovljenih trzaja i bljeskova (npr. dve sekunde), pa se vraća u mirovanje; promena stanja ili smrt ga prekida. Trajanje rafala u katalogu zadaje priča, a u igri igra koja koristi blok.

<a id="obavezne-faze-unistenja"></a>
### Obavezne faze uništenja

Svako uništivo vozilo i oruđe u 2D i 3D katalogu prikazuje sve faze, po redosledu iz [ART-a](ART.md#oštećenja):

| Prikaz | Šta se vidi |
|---|---|
| Ispravno | Izvorna boja, kompletni delovi i čitljiva silueta. |
| **Pogođen** | Već prvi pogodak ostavlja trajan trag (ogoljena boja, udubljenje, garež) koji ostaje kad prođu bljesak i prašina. |
| **Uništen** (`dead`) | Kumulativna šteta i aktivan efekat (žarište, dim) koji ostaje i kad se prvi prasak raziđe; letelica odigra pad ako ga ima. |
| **Olupina** (`wreck`) | Završni oštećeni art kao hladan ostatak, bez vatre, dima, eksplozije i pada. |

Proveri direktan izbor `dead` i `wreck`, dugme `hit` i **Reset**, zdravlje tik iznad i ispod praga oštećenja i praga dima, pa popravku. Sva četiri prikaza uporedi u istom kadru i razmeri: trag prvog pogotka ostaje i na uništenom, a aktivno i hladno stanje se razlikuju.

## Provere

Spremnost modela vidi se u katalogu filterima „Lowpoly” i „Game-ready”. Izveštaj sa brojem trouglova, stanjima i stavkama koje nedostaju za tenkove, drumska vozila i avione ispisuje `node --import ./tests/unit/setup/register.js scripts/model-readiness.js [--lowpoly] [--game-ready]`, a ne čuva se u fajlu (vlasnik). Podatke za filtere ([modelReadiness.json](../data/modelReadiness.json)) osvežava `npm run models`; [test](../tests/unit/scripts/modelReadiness.test.js) pada dok podaci zaostaju za modelima.

- Oznaku `lowpoly` u ovom izveštaju dobijaju modeli sa najviše 3.000 trouglova (vlasnik).
- `game-ready` traži pokrete i stanja prema ulozi i do 50.000 trouglova. Tenk sa kupolom traži dve pokretne gusenice, okret kupole i elevaciju cevi. Jurišni top traži gusenice i elevaciju. Kamion traži okretanje točkova i skretanje. Svaki avion traži elisu koja se okreće. Avion koji igrač vozi i vidi (bombarderi [Ratweeka](../scenes/ratweek/startScreen.js)) traži i krilca, visinsko i pravac kormilo; kod ostalih su to dodatak (vlasnik). Stanja se čitaju iz tela koje koristi bazen.
- Blaži `enemyReady`, za neprijatelja (vlasnik), traži ista stanja i budžet trouglova, a od pokreta samo ono čime nišani i leti: kupolu i cev tenka, cev jurišnog topa i tanketa, elisu aviona; okretanje gusenica i točkova, skretanje i kormila ne traži.
- Oznake se računaju za svaki fajl. `gameReady: null` označava art za koji nema profila provere ili fajl koji nije mogao da se izmeri.

- [catalogCoverage](../tests/unit/catalog/catalogCoverage.test.js) traži priču za svakog aktera sa spiska svojih foldera; nova vrsta bloka van njih dodaje svoj folder u spisak.

Sklopive sekcije koriste native `details`/`summary`; `summary` mora biti UI cilj u [inputContext](../core/io/inputContext.js), da tastatura igre ne presretne Space i Enter.

Katalog namerno nema alate koji traže build, kontrole iz unutrašnjih polja objekta ni upravljanje vremenom igre, poput pauze ili usporavanja.

## Uniforma i pripadnost

Panel likova posle performansi prikazuje odeljak „Info”. Podaci pripadaju izgledu: 2D atlas koristi `art.uniform`, 3D opis `description.uniform`, a varijacija može imati svoj `look.uniform` ili `look.value.uniform`. Zajednički opisi su u [uniforms](../core/actor/soldiers/uniforms.js), prikaz u [uniformStats](../catalog/uniformStats.js); nisu deo zdravlja, oružja ni fizike.

Zapis ima `name` (uniforma), `army`, `branch` (rod), `unit` (jedinica), `candidates`, `period`, `note` i `reference: { title, href }`. Prikazuju se samo poznata polja; `period`, `note` i `reference` su interni, pa katalog nema polje „Uzor”. Uniforma se opisuje prema onome što crtež ili tekstura pokazuju: kroj, boja, oznake i period po kroju, prema [mapi uniformi](ART.md#mapa-uniformi). Jedinica se unosi samo kad je vidljiva na oznakama ili kad lik prikazuje istorijsku ličnost; nivo i bitka u kojima se lik pojavljuje nisu dokaz jedinice. `army` je čist naziv vojske iz spiska frakcija u [catalog.js](../catalog/catalog.js), jer po njemu katalog svrstava vojnika; procena i ograde idu u `note`. Polje `candidates` („Moguće jedinice”) navodi jedinice sa jugoslovenskog ratišta čiji kroj i period odgovaraju izgledu.

Promena izgleda bira ceo nov zapis, bez nasleđivanja redova stare uniforme; `uniform: null` označava izgled bez identifikacije i sprečava preuzimanje zapisa osnovnog modela. Priprema liste izgleda ne sme prepisati već zadat `look.uniform`, ni `null`.

Partizanima je dovoljan opšti opis „Mešovita vojna i civilna odeća”. Kod regularnih vojski opis precizno odgovara izabranom kompletu: promena uniforme, šinjela, kape ili maskirnog uzorka menja opis, a promena lica ili oružja ne. Boju opisa proveriti na prikazanom modelu (tekstura, materijal, shader), ne po imenu materijala.

[Pregled pripadnosti](references/ww2-yu/jedinice-kataloga.json) čuva samo izvore o jedinicama i razloge za izglede bez utvrđene jedinice; istorijska i vizuelna baza je [mapa uniformi](ART.md#mapa-uniformi).

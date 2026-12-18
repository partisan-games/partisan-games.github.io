# PLAN

Otvoreni poslovi projekta, bez istorije.

| # | ID | Posao | Status |
|---|---|---|---|
| 36 | [MALI-ASETI](#mali-aseti) | Igre na telefonu učitavaju manje pozadine, sprajtove i teksture modela | 📋 TODO |
| 37 | [IKONICA](#ikonica) | Nova ikonica sajta i favicon | 📋 TODO |

Redosled: prvo ono od čega drugo zavisi ili što menja iste fajlove, da se svaki fajl obradi jednim prolazom; zatim, među nezavisnim, ono što donosi više za manje rada. Olakšani modeli idu pre sabijanja i učitavanja po potrebi, lica pre raspodele po nivoima, a bot na kraju, kad su igre gotove. Stavka koja čeka vlasnika ne zaustavlja ostale. Odloženo ide na dno spiska (vlasnik).

Urađena stavka se briše, a trajne odluke idu u matične dokumente. ID-jevi se ne koriste ponovo. [Podela znanja](DOCS.md#gde-pripada-znanje)

<a id="mali-aseti"></a>
## MALI-ASETI · Manje verzije resursa za telefon

**Obim (vlasnik).** Manje verzije vizuelnih resursa učitavaju se samo u igrama na telefonima i tabletima koje prepoznaje [`isHandheld`](../config.js#L21). Veličina prati prostor u kome se slika crta. Pozadine smeju da se razvuku. WebP kvaliteta 90 je prihvatljiv za piksel-art. Računari koriste izvorne fajlove. Obrada zvuka je odložena.

**Polazište (kod proveren na `d0b92313`).**

- Platno 2D igre ima dimenzije prozora u CSS pikselima. `viewport` opisuje vidljivi deo sveta, koji se može skalirati pre crtanja. Za izbor varijante koristi se veličina nacrtanog dela na platnu. Kod 3D igara uzima se veličina projekcije u kadru pri najbližem uobičajenom pogledu i gustina crtanja, koja je na dodirnim ekranima ograničena na 1,5. [canvas2d.js](../core/io/canvas2d.js#L9) · [Scene3D.js](../core/Scene3D.js#L16)
- Ranija proba na Ustanku dala je 512×341 iz 1536×1024, uzorkovanjem iz sredine grupa od 3 px. Korak 2 ponavlja probu na sva tri ulaza pre šire obrade.

**Pozadine za početni popis.** Veličine označavaju fajlove na disku i služe za izbor sledeće probe.

| Igra | Pozadine | Oko |
|---|---|---|
| Beograd | 4 panorame 5000×1024 ([streets.js](../scenes/belgrade/streets.js)) | 9,4 MB |
| Sremski front | 7 slika i slojevi Batine ([battlefields.js](../scenes/syrmian-front/battlefields.js)) | 2,8 MB |
| Šolta | 4 PNG slike obale i vode ([Obala.js](../scenes/solta/Obala.js#L72)) | 0,9 MB |
| Neretva | 3 slike 1536×1024 | 0,6 MB |
| Vis | Okean 640×1440 i [pokretna pozadina](../scenes/vis/PokretnaPozadina.js) | 0,4 MB + |
| Ustanak | 3 slike 1536×1024 i pločice tla ([Battlefield.js](../scenes/uprising/Battlefield.js)) | 0,3 MB |
| Krupanj | 5 pločica do 512 px ([Scenery.js](../scenes/krupanj/Scenery.js#L45)) | 0,06 MB |

**Koraci.**

1. [ ] **Izbor putanje pri učitavanju iz igre.** Uvedi zajednički `assetUrl` sa eksplicitnim kontekstom igre i pravilom `isHandheld`. Poziv bez tog konteksta i desktop dobijaju izvorni URL. Lokalni manifest `assets/phone.json` počinje prazan i za svaku sliku beleži putanju i dimenzije izvora i dostupnih varijanti. Izaberi najmanju upisanu varijantu koja zadovoljava veličinu crtanja. Za pozadine je dozvoljena upisana manja varijanta posle vizuelne probe. Kada veličina nije poznata ili nema odgovarajuće varijante, koristi izvor. Odredi veličinu pri ulasku u igru ili nivo. Promena prozora usred nivoa zadržava geometriju i već učitane fajlove, a sledeći ulazak ponovo bira varijantu. Sačuvaj parametre URL-a. Učitaj manifest pre prvog izbora, jednom za igru, uz prelaz na izvore ako je nedostupan.
   Gotovo kad jedinični test sa probnim manifestom pokriva telefon, tablet, desktop, poziv izvan igre, nepoznatu putanju i nedostupan manifest. Potrošači se povezuju redom u koracima 2–5, kad mogu pravilno da crtaju varijante.

2. [ ] **Skripta i proba na Ustanku.** Dodaj `npm run phone-assets` i popis izabranih ulaza koje igre stvarno učitavaju. Umanjuj iz verzije koju igra trenutno koristi. Za pikselizovane pozadine probaj celobrojne grupe, uzorkuj sredinu i rekonstruiši sliku najbližim susedom. Uzmi najveću grupu koja ima bar 90% identičnih vraćenih piksela. Ako nijedna grupa ne prođe ili slika ima drugačiji stil, primeni uobičajeno umanjenje do ciljnih dimenzija. Zadrži proporcije i alfu, koristi WebP kvaliteta 90 i upiši samo izlaze koji štede bar 30%. Proveri da svi upisani fajlovi postoje pre objave manifesta. Kada se ulaz ukloni ili prestane da ispunjava kriterijum, ukloni zastareli zapis i pripadajući generisani fajl. Izvore čuvaj.
   Gotovo kad proba na sve tri pozadine Ustanka potvrdi očekivanih 512×341 ili objasni razliku po fajlu, a drugo pokretanje daje iste bajtove. Povezivanje sa igrom i provera geometrije slede u koraku 3.

3. [ ] **Pozadine, panorame i slojevi.** Zadrži koordinate sveta, pozicije rekvizita, požara, pločica i slojeva u izvornim jedinicama. Razmeru X i Y dobavi iz dimenzija izvora i male slike i primeni na izvornu oblast u `drawImage`. Za kompoziciju slojeva koristi logičke dimenzije iz `layout.json`. U [`BattleBackground`](../core/objects/BattleBackground.js#L73) proveri osnovu, oblake, opcione aktere i rekvizite. Kadriranje [beogradske panorame](../scenes/belgrade/Panorama.js#L23) mora raditi do oba kraja pomeranja. Kod [Šolte](../scenes/solta/Obala.js#L128) proveri izreze i spojeve obale i vode, kod [Ustanka](../scenes/uprising/GroundLayer.js#L95) ponavljanje tla preko kratera, a kod [Franje Kluza](../scenes/franjo-kluz/ParallaxLayer.js#L18) položaj i ponavljanje paralaksnih slika. Popis iz tabele dopuni stvarno korišćenim slikama iz `game-ready/scenery` i pozadinama ostalih igara, uključujući nivoe i slojeve koji se učitavaju posle Starta. Prvo proveri Ustanak na 640×360. Zatim obradi Beograd i nastavi prema veličini izvornih fajlova.
   Gotovo kad ciljani testovi potvrde isti vidljivi izrez i iste tačke na ekranu, a u mobilnoj proveri nema novih grešaka zahteva, praznih traka ni vidljivih spojeva. U pregledaču potvrdi da igra za odabranu pozadinu učitava manju varijantu.

4. [ ] **Sprajtovi i atlasi.** Popiši stvarno korišćene atlase, uključujući slojeve, oštećenja i efekte. Kreni od [`ArtClip`](../core/actor/sprites/ArtClip.js#L20) i [`ActorAtlas`](../core/actor/sprites/ActorAtlas.js#L19), pa proveri zasebne čitače poput [`AtlasSprite`](../core/actor/sprites/AtlasSprite.js#L34), [`StandingSprite`](../core/actor/sprites/StandingSprite.js#L27) i [`AtlasPart`](../core/actor/sprites/AtlasPart.js#L17). Kadrovi, ivice, sidra i veličina na ekranu ostaju u izvornim jedinicama. Pri isecanju primeni razmeru za konkretnu sliku, uključujući zasebne slojeve i oštećenja. Zadrži alfu i razmake između kadrova. Polovinu veličine probaj po atlasu. Za prikaze ispod 24 px visine zadrži izvor pri prvoj obradi. Ako čitač zaključuje dimenzije geometrije iz slike, poveži ga sa izvornim dimenzijama pre uključivanja varijante.
   Gotovo kad test potvrdi isti položaj i veličinu osnovnog kadra i sloja i kad animacija i oštećenja u telefonu ostanu čitljivi bez piksela susednog kadra.

5. [ ] **Teksture i modeli u 3D igrama.** Biraj među teksturama i modelima koje igre učitavaju, uključujući spoljne mape modela, zamenske boje i teksture okruženja. Za FBX prvo zadrži postojeće razrešavanje relativnih putanja i zamenu ekstenzije, pa primeni `assetUrl`. GLTF/GLB dobija menadžer sa pravilom igre za spoljne teksture. Ugrađena slika se menja izradom manjeg GLB-a koji se bira pre učitavanja. `blob:` i `data:` ostaju interne putanje. Odvoji ključeve deljenih učitavanja po stvarno razrešenom modelu i skupu tekstura, da istovremeni pozivi za različite varijante dobiju odgovarajući rezultat. Proveri i direktno učitavanje mapa, naročito [`repaint`](../core3d/loaders.js#L32), kao i [postojeće razrešavanje za FBX](../core3d/loaders.js#L190) i [učitavanje GLB-a](../core3d/loaders.js#L146).
   Probaj 256 px za manje mape i 512 px za atlas zgrade od 1024 px. Dimenzije potvrdi u kadru igre. Čuvaj alfu, UV i značenje kanala. Visinske mape i teksture čije piksele igra koristi kao podatke ostavi na izvoru. Prati [redosled obrade GLB-a](OBRADA-3D.md#obavezne-optimizacije) sa Dracom na kraju. Proveri manji model prema izvornom za čvorove, materijale, animacije i geometriju pomoću [`glb-compare`](../scripts/glb-compare.mjs) gde je primenljivo.
   Gotovo kad testovi učitavanja pokriju običan i manji model sa ugrađenom mapom i model sa spoljnom mapom. U pogođenim 3D igrama na telefonu proveri da su učitane manje varijante i da se prikazuju sve potrebne teksture. Provera koristi testove učitavanja i igre. Komanda `npm run models` upisuje [podatke o modelima](../scripts/model-readiness.js#L298).

6. [ ] **Završna provera i pravilo za novi art.** Pokreni ciljane testove nivoa, `npm test` i `npm run check`. Na 640×360 i na tabletu proveri da igre učitavaju predviđene varijante bez dodatnog učitavanja izvora i da slike pravilno izgledaju. Na desktopu proveri da iste scene koriste izvore. Kroz igru prođi početni ekran, početak igre i odabranu kasniju deonicu ili drugi nivo. U [OPTIMIZACIJI](OPTIMIZACIJA.md#učitavanje) upiši pravilo izbora varijante, u [ART-u](ART.md) način ponovnog generisanja kad se izvor menja. Koristi postojeće [dozvole za lokalne provere](DOCS.md#rad-agenata).

<a id="ikonica"></a>
## IKONICA · Nova ikonica i favicon

**Zahtev (vlasnik).** Sajt dobija novu ikonicu i novi favicon.

**Stanje.** Sadašnja ikonica je crna bomba sa narandžastim fitiljem na providnoj podlozi. Postoji u četiri fajla: [favicon.ico](../favicon.ico) (16, 32 i 48 px, pregledač ga traži sam jer ga [index.html](../index.html) ne navodi), [icon-192.png](../assets/images/icons/icon-192.png) i [icon-512.png](../assets/images/icons/icon-512.png) iz [manifest.webmanifest](../manifest.webmanifest#L10-L13), za ikonicu na početnom ekranu telefona, i [apple-touch-icon.png](../assets/images/icons/apple-touch-icon.png) od 180 px ([index.html:17](../index.html#L17)), za iPhone.

**Koraci.**

1. [ ] Vlasnik bira motiv. Uslov je da se oblik prepozna i na 16 px, pa bez sitnih detalja i teksta.
2. [ ] Iz jednog izvora od 1024 px napravi sva četiri fajla. Ikonica za iPhone ide na neprovidnoj podlozi `#222222`, boji iz manifesta, jer iOS providnu podlogu popuni crnom. Ikonice iz manifesta dobijaju i verziju sa `"purpose": "maskable"`, sa motivom u sredini sa 80% širine, jer Android ikonicu iseca u krug ili zaobljen kvadrat. Favicon dobija i SVG verziju, navedenu u [index.html](../index.html).
3. [ ] Gotovo kad: nova ikonica se vidi na kartici pregledača i u ikonici dodatoj na početni ekran Androida i iPhone-a. Proverava vlasnik na svom telefonu, jer pregledač na računaru ne prikazuje ikonicu sa početnog ekrana.

**Pitanje za vlasnika.** Koji motiv: crvena zvezda, partizanska kapa (titovka), puška, tenk, ili nešto drugo?

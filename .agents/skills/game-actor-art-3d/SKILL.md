---
name: game-actor-art-3d
description: "Precrtava teksture 3D aktera Partisan Games u odobreni pixel art, usklađen sa 2D artom. Koristi za nove ili dorađene teksture likova, vozila i opreme na postojećim modelima."
---

# Pixel art za 3D aktere

Prati [odobreni stil](../../../docs/ART.md#3d). Uporedi Kočin odobreni izgled u katalogu sa uzorom iz 2D igre. Uzmi zajednički jezik boje, kontrasta i ivica, uz prepoznatljive materijale i identitet svakog aktera. Za 2D sprite i njegove poze primeni veštinu game-actor-art-2d.

## Izvor i novi crtež

Za svaki nemački art obavezno prvo pročitaj [bazu nemačkih uniformi u Jugoslaviji](../../../docs/ART.md#mapa-uniformi) i otvori odgovarajući vizuelni izvor. Uz poreklo teksture zabeleži mesto, datum, organizaciju/rod, jedinicu ako je poznata, ulogu i šta je rekonstrukcija. Pravilo važi i za varijacije, posade i pale borce. Postojeći model, AI art i kolorizacija nisu dokaz istorijske uniforme.

Odaberi komplet odgovarajućeg čina: generalske i oficirske detalje ne prenosi na običnog vojnika. Mapa ima jedan unos po uniformi sa više slika prema [pravilima mape](../../../docs/ART.md#pravila-mape); nova tekstura ili drugi izvor nisu zasebna grupa. Potvrđene krojeve, boje i oznake razlikuj od stilskog uzora i proveri [prateće istraživanje](../../../docs/references/ww2-yu/nemacke-uniforme/istrazivanje.md) kada treba razjasniti period, rod ili jedinicu.

**Precrtavanje 3D modela radi se samo na postojećim teksturama i maskama.** Pri precrtavanju se ne dodaje geometrija, ne preoblikuje postojeća i ne zamenjuju delovi geometrijom drugog modela; oblik se menja samo na vlasnikov nalog, kao poseban zadatak, po [doradi 3D likova](../../../docs/LIKOVI-3D.md#rigovani-likovi). Detalje poput kape, kose i brade nacrtaj na postojećoj UV mapi.

Novu varijaciju vozila, uključujući Dunkelgrau, izrađuj kao nov crtež generatorom na čistom UV šablonu. Postojeće slike služe za razumevanje rasporeda i detalja. Programska priprema poravnava novi crtež, uređuje paletu, pakuje slike i čuva njihove izvore. Uzor postupka je novi crtež Panharda 178.

Svaku buduću novu teksturu postojećeg modela poveži kao zaseban izgled u katalogu, uz dostupan original za poređenje, prema [pravilu za nove teksture](../../../docs/ART.md#3d). Koristi istu geometriju i postojeće izbore materijala. Odobrenje novog izgleda ne znači brisanje originala; za to je potreban izričit nalog vlasnika. Ranije zamenjene teksture ne vraćaj bez naloga.

Kad precrtavaš generičke vojnike, napravi novu varijaciju sa prepoznatljivo drugačijim licem, kosom ili obrvama. Kod regularnih vojski sačuvaj istorijski potvrđenu propisanu boju, šaru i oznake za jedinicu i period; postojeći art nije dokaz njihove tačnosti. Za imenovane likove prati odobreni identitet, a partizansku odeću prilagodi dogovorenom izgledu.

1. Pronađi model, materijale i potrošače. Pogledaj stvarni model i njegove UV mape, uključujući ugrađene FBX ili GLB teksture, pre crtanja. Kod zajedničkog atlasa proveri koji UV delovi zaista pripadaju pojedinačnim materijalima i akterima, uključujući preklopljena ostrva. Istorijske boje i oznake uzmi iz potvrđenih projektnih izvora.
2. Referenci iz 2D arta daj ulogu likovnog uzora, a postojećoj UV mapi ulogu tehničkog rasporeda. Nacrtaj nove bojene površine i detalje u čitljivim grupama oštrih piksela. Za raster koristi imagegen ako zadatak traži generisanje ili precrtavanje, pa rezultat svedi na pravu mrežu i paletu prema [pravilu za generisan pixel art](../../../docs/ART.md#generisan-pixel-art). Čuvaj traženi identitet, osnovne materijale, oznake i oblik. Za jednobojan materijal ostavi jednobojnu teksturu kad je tako dogovoreno, pa neka volumen daje svetlo scene.
3. Poravnaj novi crtež sa stvarnim UV koordinatama. Za pomerena ostrva koristi uparene tačke kao u pripremi Kočinih tekstura. Za oznaku koja prelazi UV šav proveri veličinu i položaj na samom modelu. Za lokalnu doradu izmeni samo pripadajuću mapu ili njenu masku. Postojeće mere, geometrija, UV koordinate, kostur i animacije vode prikaz i posle precrtavanja. Sačuvaj izvornik, poreklo i ponovljivu pripremu.

## Teksture tenkova

- Pre izrade označenog UV vodiča proveri smer nosa i vertikalu u stvarnom modelu. Različite ose izvora moraju se prevesti u isti prostor za oznake „napred”, „pozadi”, „levo” i „desno”; tek onda crtaj rešetke, vizire i poklopce. Uzor je [priprema atlasa](../../../scripts/glb-tank-art-atlas.py).
- Kada vlasnik traži više detalja, nacrtaj prepoznatljive delove prema modelu i referenci, poput šrafova, šarki, rešetki, otvora i nosača. Za raspored i poravnanje koristi [postupak za teksture tenkova](../../../docs/OBRADA-3D.md#teksture-tenkova). Pri lokalnoj doradi čuvaj prihvaćene površine maskom.
- Pregled obuhvata oba boka, prednju i zadnju stranu i palubu odozgo. Točkove proveri po centrima glavčina i obručima, a gusenice i po gazištu viđenom spreda i otpozadi. Posle crtanja oklopa proveri da bočne felne nisu ostale prazne; različiti tipovi točkova traže različite detalje i očuvanu dvostranost izvornih ploha. Kupolu okreni u oba smera uz podignutu cev i posmatraj spoj s krovom trupa u svakom traženom izgledu.
- Kada vlasnik traži uklanjanje izgleda, primeni [uklanjanje varijacije](../../../docs/KATALOG.md#uklanjanje-varijacije-modela), a njegove izvore obriši po [pravilu](../../../docs/ART.md#samo-ono-sto-se-ucitava).

## Boje i granice na avionima

- **Paleta čuva materijale.** Paletu računaj iz korišćenih UV ostrva, bez dominacije prazne podloge. Staklu rezerviši sopstvene plave nijanse da ga svođenje boja ne pretvori u zeleno; okvire, alfu i ostale površine čuvaj lokalnom maskom.
- **Traka i oznaka su jasni oblici.** Identifikaciona traka ima punu boju i oštre granice, a oznaka čitljiv geometrijski obrazac u svojoj razmeri. Razmrljane piksele izvornika ne vraćaj preko novog crteža kao završnu oznaku. Proveri oba boka, gornju i donju stranu; ponovljeni UV može preneti jednu masku na neočekivanu površinu.
- **Donja boja ostaje pri dnu.** Za traženu jednobojnu donju stranu sačuvaj jednu osnovnu boju, uz senčenje scene. Granicu proceni prema preseku i visini boka, ne samo predznaku normale: blago nadole okrenut bok nije isto što i donja ploha. Posle promene uporedi bočni izgled, ne samo pogled odozdo. Prag nagiba određuje se za konkretan model; vrednost iz jednog aviona nije opšte pravilo ni istorijski dokaz.
- **Zajednički UV nije nezavisan crtež.** Pre bojenja izmeri preklapanje gornjih i donjih ploha. Kada dele iste piksele, nezavisnu donju boju po potrebi dodeli postojećim trouglovima kroz materijal; sačuvaj pozicije, normale, UV, staklo i pokretne delove, pa zabeleži dodatni trošak. Promenu oblika ne podrazumevaj.
- **Granica materijala ne seče oznaku.** Posle razdvajanja ploha proveri svaki dodatak preko spoja. Za delove istog krutog tela koristi postojeći `acrossMaterials` prema [postupku za oznake](../../../docs/OBRADA-3D.md#oznake-vojske), uz isti položaj i veličinu. Ne pomeraj ili smanjuj oznaku da sakriješ odsecanje.
- **Dokaz prati obim provere.** Jednake koordinate i broj trouglova ne potvrđuju dobru visinu granice ili lepo naleganje oznake. Bez odobrenog pregleda modela jasno navedi da su provereni samo teksture i numerički podaci; izgled ne proglašavaj vizuelno potvrđenim.

## Pixel art od postojećih slika

Bez generatora slika pixel art je postojeća slika prepolovljena i obojena sa nekoliko svojih boja, bez ditheringa, sa oštrim pikselima:

- Slike u GLB-u: dodaj model u `SUBJECTS` [pixel-models.py](../../../scripts/pixel-models.py); original ide u `art-source/`, a posle pokreni `set_bare_colours` iz [paint-vehicles.py](../../../scripts/paint-vehicles.py), jer upisuje u isti `model.glb`.
- Zajednička tekstura (`assets/images/textures`) ide u `pixel-art/` pod istom putanjom, a slika uz FBX/OBJ zamenjuje se na mestu, sa originalom u `art-source/` ([pixel-textures.py](../../../scripts/pixel-textures.py)). Model tada dobija `pixelated: true`, inače je crta razmazano.
- Jednobojna slika (npr. Dunkelgrau bez ikakvog crteža) nema iz čega da se umanji, pa umanjena ostaje ravna boja: takav model se crta ispočetka iz svog oblika u `SUBJECTS` [pixel-paint-glb.py](../../../scripts/pixel-paint-glb.py), sa svetlom po nagibu ploča, senkama iz njegove slike okluzije, tamnim i istrošenim ivicama i blatom pri dnu. Slike koje GLB samo imenuje (`uri`) katalog ne prepoznaje po imenu, jer ih učitava bez adrese, pa „Osnovna” dolazi iz kopije GLB-a u `art-source/` koja nosi originale; skript je pravi sam.
- Pixel art je podrazumevan i u igrama, a original ostaje druga varijacija, „Osnovna” (vlasnik): oba skripta upisuju par pixel art → original u [pixelArt.json](../../../data/pixelArt.json), a katalog po njemu nudi dugmad „Pixel art” i „Osnovna” ([pixelArt.js](../../../catalog/pixelArt.js)). Model iz `WEAR_ORIGINAL` (npr. Proleterka) nosi original, a pixel art ide u `pixel-art/` pored njega. Original se zato nikad ne briše iz `art-source/`.
- Providnost (lišće, ograde) se čuva kao cela ili nikakva; piksel pokriven bar četvrtinom ostaje, inače se tanke grane prorede.
- Kod male slike-palete proveri koliko UV prostora koristi svaki deo. Za tražene nacrtane detalje proširi atlas i poravnaj UV postojećih ploha prema [postupku za teksture tenkova](../../../docs/OBRADA-3D.md#teksture-tenkova).
- Posle izmene pregledaj stare i nove slike jednu pored druge: mediancut ume da stopi bliske boje kamuflaže, pa slika te traži više boja.

## Oznake odvojene od teksture

Oznake vojske naslikane u teksturi vozila ili aviona (krst, zvezda, šahovnica, kukasti krst) odvoji pre pixel arta, pa jedan pixel art služi svakoj vojsci:

1. Nađi oznake na slici i preko UV mape izračunaj gde su na modelu: mesto, normalu, pravac nagore i veličinu u prostoru dela. Dodaci prenose tačno one oznake koje je slika imala, na istim mestima i iste veličine; ne dodaju se oznake ni vojske koje slika nije imala, osim po vlasnikovom nalogu.
2. Izbriši ih iz slike: maska samo piksela oznake, popuna okolnom kamuflažom razlivanjem sa ivica, bez crne pozadine između ostrva i sivih šavova. Najbliži piksel ostavlja vidljive tragove; uporedi uvećan isečak pre i posle.
3. Mesta upiši u [markings.json](../../../data/markings.json); [markings.js](../../../core3d/markings.js) ih lepi kao `DecalGeometry`, dete dela. Slike oznaka su pixel art od 32 piksela sa oštrim pikselima ([marking-pictures.py](../../../scripts/marking-pictures.py)); 16 je pregrubo, a 64 ne donosi vidljivu razliku.
   Novu oznaku nacrtaj ručno, piksel po piksel, kao zvezdu: samo ono što je naslikano na vozilu, bez platna ili pozadine oko njega, i bez prozirnih ili istačkanih piksela kao senke. Umanjena ili precrtana slika iz izvora (zastava, fotografija) nije pixel art: sitni delovi i slova se raspadnu, a pozadina ostane. Natpis piši sopstvenim pikselskim fontom, slova 3 do 5 piksela široka i 5 visoka; odnos širine i visine mesta u [markings.json](../../../data/markings.json) uskladi sa slikom.
4. Očišćene slike ostaju u `art-source/` po materijalu, a pixel art iz njih se upisuje u sam `model.glb`, umesto starih slika, sa oštrim pikselima ([pixel-models.py](../../../scripts/pixel-models.py)); drugi izgled je samo slike na istoj geometriji ([pixelArt.json](../../../data/pixelArt.json)), nikad drugi GLB. U katalogu su oznake „Dodaci”, a padajući meni piše „Oznake”.
5. Proveri u katalogu oznake sa obe strane, a asimetrične (zvezda) i sa vrha i dna, iz ugla koji ne vara: dugačka traka pokazuje pravac pouzdanije od zvezde viđene ukoso.

## Optimizacija modela

Pri svakom precrtavanju obavezno proceni trošak modela u sceni koja ga koristi. Proveri broj trouglova, materijala i poziva za iscrtavanje, veličinu tekstura i koliko se primeraka vidi odjednom. Razmotri spajanje kompatibilnih delova, uklanjanje duplikata, ponovnu upotrebu materijala, lakše teksture ili jednostavniji prikaz na udaljenosti. Izaberi samo mere koje rešavaju utvrđeni trošak.

Procena optimizacije je deo precrtavanja. Zahvate u geometriji predloži kao zaseban zadatak. Ako optimizuješ, uporedi stanje pre i posle istom merom u uporedivom prikazu. Izvorni model ostaje samo u gitu ([pravilo](../../../docs/ART.md#samo-ono-sto-se-ucitava)); proveri UV šavove, siluetu, providne i pokretne delove, kostur i animacije. Ako model već odgovara svojoj upotrebi, ukratko zabeleži razlog.

## Katalog i provera

- Za uništiva vozila i oruđa obavezno uporedi ispravan model, trajno nacrtan **Pogođen**, aktivno uništenje (`dead`) i hladnu **Olupinu** (`wreck`) iz istih uglova i pri istom svetlu. Sačuvaj tragove pogotka i pojačaj ih na završnom modelu. Pre predaje proveri dugmad i razliku koja ostaje vidljiva i posle kratkih efekata, prema [obaveznim fazama u katalogu](../../../docs/KATALOG.md#obavezne-faze-unistenja).
- Za svakog aktera prvo poveži jednu Pixel art varijaciju u katalogu, uz iste animacije i položaj pregleda. Zatim precrtaj sve njegove postojeće varijacije, zadržavajući njihov identitet i deleći teksture tamo gde odgovaraju istom izgledu. Sledi dogovoreni obim za promenu podrazumevanog prikaza i upotrebu zajedničke teksture u igrama.
- Pregledaj model spreda, sa strane i otpozadi, pri uobičajenoj veličini prikaza i izbliza. Proveri šavove, ivice uz različite materijale, boje pod svetlom i čitljivost oznaka. Za lik proveri pokret lica i odeće koji otkriva šavove, a za vozilo i opremu odvojene pokretne delove. Preglede pokreći u okviru [pravila projekta](../../../docs/DOCS.md).
- Ciljana tehnička provera treba da potvrdi da se mape učitavaju, da promena varijacije čuva isti model i animacije i da se druge varijacije pravilno vraćaju. U izveštaju razlikuj šta si proverio na modelu od vlasnikovog vizuelnog odobrenja.

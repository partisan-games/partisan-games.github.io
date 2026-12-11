---
name: game-actor-art-2d
description: "Izrađuje i povezuje 2D sprite art aktera sa njihovim radnjama i prelazima u igri. Koristi pri dopuni poza, animacija i završnih prikaza aktera; ne za pozadine, UI ikone ili samostalno sređivanje fizike."
---

# Art aktera u igri

Ova veština važi samo za projekat Partisan Games. Spoji crtež, radnju i prikaz u upotrebljivog aktera; ugovor arta vodi [ART](../../../docs/ART.md), odgovornosti [ARHITEKTURA](../../../docs/ARHITEKTURA.md), a obim provera [TESTING](../../../docs/TESTING.md). Konkretni resursi i nalazi ostaju u tim dokumentima.

## Pre izmene

- Pregledaj stvarnu izvornu sliku i najmanji relevantan lanac potrošača. Prikaz, logiku radnje, mapiranje, pregled i nivoe čitaj u meri u kojoj ih zahtev dotiče; art-only zadatak ne traži pregled celog gameplay-a. Naziv fajla ili klase ne dokazuje pogled, celo telo ni pokrivenost radnji. Razlikuj nedostajući crtež, pogrešno mapiranje i problem simulacije.
- Pre generisanja ili povezivanja proveri šta već postoji u radnoj verziji. Postojeća, nekomitovana dopuna nije nedostajući resurs; ne ponavljaj je samo zato što je nema u `HEAD`-u.
- Pre upotrebe izvorne sličice kao ideje primeni [obaveznu obradu i precrtavanje](../../../docs/ART.md#izvori-i-priprema): pakovanje izvornika u atlas ili proceduralno pomeranje delova ne znači da je osnovni crtež precrtan. Proveri poreklo svih povezanih delova aktera, uključujući vozilo i posadu, pre predaje igri i katalogu.
- Za istorijsku uniformu, oznaku jedinice, šlem ili opremu prvo pročitaj istoriju u README-u foldera svoje igre (`scenes/<igra>/README.md`) za mesto i vreme, pa odgovarajuće [reference uniformi](../../../docs/references/ww2-yu/) i stvarni istorijski izvor. Postojeći pixel art može biti stilska ili identitetska referenca, ali nije dokaz istorijskog izgleda; iz njega ne izmišljaj boje i oznake jedinice.
- Za svaki nemački art obavezno prvo pročitaj [bazu nemačkih uniformi u Jugoslaviji](../../../docs/ART.md#mapa-uniformi) i otvori odgovarajući vizuelni izvor. Uz poreklo arta zabeleži mesto, datum, organizaciju/rod, jedinicu ako je poznata, ulogu i šta je rekonstrukcija. To važi i za varijacije, posade i pale borce; ne preslikavaj SS oznake na Heer niti dokazuješ boju kolorizacijom.
- Biraj referencu odgovarajuće uniforme i čina; generalski ili oficirski primer nije uzor za običnog vojnika. Pri dopuni baze prati [pravila mape](../../../docs/ART.md#pravila-mape): postojeći unos uniforme prima više slika, a izvor, jedinica, čin i period ostaju podaci uz prikaz. Projektni art služi za stil i čitljivost; istorijske detalje proveri i u [istraživanju](../../../docs/references/ww2-yu/nemacke-uniforme/istrazivanje.md), bez izmišljanja M-oznake, jedinice ili maskirnog uzorka iz sitnog spritea.
- Sačuvaj identitet prihvaćenog aktera. Potrebne sposobnosti proceni prema njegovoj ulozi, a ne samo trenutnom nivou; utvrđenu nepotpunost zabeleži bez samovoljnog širenja zadatka. Ako je dogovoren samo art, završi pripremu i jasno označi da povezivanje nije urađeno.
- Pri ujednačavanju vojnika prvo izmeri vidljivu izvornu figuru, kataloško uvećanje i stvarno povezane radnje. Primenjuj [pravila stila, identiteta i razmere](../../../docs/ART.md#stil). Aktera definiši prema pogledu i rasponu veličina prikaza. Probnu pozu proveri na oba kraja raspona pre animiranja. Katalog i igre podrazumevano dele isti atlas. Ako mali prikaz zahteva pojednostavljen crtež, zadrži zajedničku logiku, stanja i događaje animacije. Pre generisanja popiši poze i uklopi njihov broj u izlaznu rezoluciju.

## Ugovor crteža

- Cilj dopune je [kompletan vojnik sa pogledima svoje uloge](../../../docs/ART.md#kompletan-lik-i-pogledi), a ne niz odvojenih kataloških likova. Pre crtanja proveri stvarni borbeni pogled i potrošače; za FPS pucanj cev ide ka kameri. Novi pogled nacrtaj kao zaseban atlas iste osobe, uz očuvan prethodni atlas i njegove potrošače.
- Razlikuj lagani korak (`walk`) i trčanje (`run`). Oba klipa su zajednička svim podržanim borbenim pogledima; ne precrtavaj ih samo zbog novog pogleda.
- Isti lik sa više pogleda ima jednu stavku, izbor „Pogled” i mesto direktno u svojoj frakciji, na vrhu pre podgrupa „Bočno”/„Spreda”, prema [pravilima kataloga](../../../docs/KATALOG.md#2d-katalog-kao-bazen-predmeta). Očuvaj stare linkove kao izbore istog lika.
- Proveri oba kretanja u oba pogleda, jednaku vidljivu visinu i oslonac pri promeni atlasa, kao i povratak na baš izabrano kretanje posle napada ili pogotka. Jedna funkcionalna poza, prisutna oznaka `view` ili prolazak tehničkog testa nisu potvrda kompletnosti ni vlasnikovog vizuelnog odobrenja.

- Utvrdi pogled, orijentaciju, proporcije, paletu, ćeliju, sidrište/oslonac, razmeru i alfa ugovor. Ne menjaj sudarne mere zbog praznih margina nove slike. Pregledaj i početnu pozu prethodnog stanja, ne samo izdvojeni novi klip.
- Precrtavanje čuva izričito traženi stil originala. Ne tumači „obradi/precrtaj” kao dozvolu za drugi stil, više realizma ili druge proporcije. Očuvanje stila nije očuvanje male rezolucije: prema [pravilu kvaliteta i razmere](../../../docs/ART.md#izvori-i-priprema) obezbedi stvarno nacrtane detalje za najveći planirani prikaz, uključujući krupne kadrove, bez grubog smanjivanja i ponovnog uvećavanja. Pre generisanja navedi koje stilske osobine reference ostaju iste, pa proveri i prirodnu veličinu i najveći prikaz; tehnički test nije dokaz vizuelnog kvaliteta.
- Odredi dozvoljene promene. Kada se traži samo trzaj šaka i oružja, ostatak štiti maskom i proverom piksela; ne pomeraj isečen trup ispod mirne glave. Ta nepomičnost nije pravilo za hod, pad ili radnju koja zahteva pomeranje celog tela.
- Odvoji smer radnje od strane na koju je lik okrenut. Ogledanje je prihvatljivo samo ako čuva traženi izgled i pozu. Bacanje na drugu stranu bez okretanja lika može zahtevati novi pokret, ne ogledanje postojećeg atlasa.
- Uskladi kadrove sa događajem: bomba do otpuštanja ostaje u šaci, projektil/plamen izlazi iz stvarne cevi, a završni kadar ima dogovoreno trajanje i ponašanje. Efekte koje već crta igra ne ugrađuj ponovo u telo.
- Pre predaje proveri oslonac stopala i raspon pomeranja glave tokom celog `idle` ciklusa. Otkloni trešenje uz očuvan blag pokret mirovanja. Za hod proveri smenu nogu, vezu s pređenim putem i smer na ekranu. Zasebne likove uporedi zajedno da ostanu prepoznatljivo različiti kroz sve radnje.

Za generisanje ili vizuelnu izmenu rastera koristi raspoloživi alat i pravila za slike; uklopi rezultat postojećom ponovljivom pripremom. Generisan raster pre upotrebe svedi na pravu mrežu i paletu prema [pravilu za generisan pixel art](../../../docs/ART.md#generisan-pixel-art). Sačuvaj izvor, reference, prompt i poreklo, kao i mere, kadrove, trajanja, sidrišta, tačke događaja i hashove koji su potrebni tom potrošaču. Ne propisuj svuda binarnu alfu ili isti broj kadrova: prati ugovor konkretnog arta.

## Faze i granice aktera

- Za vojnika ubijenog metkom proveri trajne tragove pogotka i krvi na odeći u završnoj pozi prema [pravilima za pale borce](../../../docs/ART.md#pali-borci-i-olupine). Isti trag prenesi kroz kadrove pada i proveri vidljivost pri veličini igre. Kratki efekat pogotka nije dovoljan dokaz da je završni crtež potpun.

- Za uništiva vozila i oruđa obavezno poveži i uporedi ispravan crtež, trajno nacrtan **Pogođen**, aktivno uništenje (`dead`) i hladnu **Olupinu** (`wreck`) na istoj razmeri i sidrištu. Tragovi pogotka prenose se i pojačavaju do završnog crteža. Dugmad i razliku posle prolaska kratkih efekata proveri prema [obaveznim fazama u katalogu](../../../docs/KATALOG.md#obavezne-faze-unistenja).
- Zdravlje nula ne znači nužno gotovu olupinu. Prati stvarni tok aktera: obaranje, pad, dodir, poleganje ili tonjenje i završetak, gde postoje. Izbor slike i skrivanje delova veži za odgovarajuću fazu. Ne dodaj svakom akteru isto novo stanje samo zato što je jednom avionu trebalo `falling`.
- Proveri ceo završetak: preostalo kretanje, oslonac pri okretanju, poslednju pozu, trajanje krvi/olupine i uklanjanje efekata. Pogrešnu fiziku ne prikrivaj pomeranjem PNG-a; u art zadatku prijavi potreban zahvat van obima umesto da sam menjaš simulaciju.
- Razdvoji aktera od scenografije koju scena sklapa sa njim. Rov nije deo vojnika, dok njegovo oružje ili propeler vozila mogu biti njegovi delovi. Uklanjanje zaklona ne docrtava noge: jasno navedi kada je postojeći art samo gornji deo tela ili krupan kadar.

## Povezivanje i dokaz

- Kada je povezivanje u obimu, koristi zajedničko mapiranje aktera u stvarnom pregledu i pronađenim nivoima. Poseban HTML/GIF nije zamena za povezivanje sa igrom, niti razlog da se napravi druga kopija animacije samo za pregled.
- Pregledaj prelaze i završetak u veličini igre. Provera samo prvog kadra, izabranog naziva klipa ili prisustva fajla ne dokazuje radnju. Ciljana automatizovana provera treba da potvrdi stvarni događaj/ponašanje; stub koji prihvati svaki napad ne dokazuje da zahtev nije izgubljen dok je akter zauzet.
- Biraj provere prema promeni: zaštita piksela i geometrije za atlase, stvarno telo/animator za prelaze, dogovoreni runtime za učitavanje i prikaz. Koristi postojeće dozvole za izvršavanje i ne dodaj punu testnu seriju ili skupe generacije po automatizmu.
- Odvojeno navedi pripremljeno, povezano, stvarno provereno i vlasnikovo prihvatanje. Daj upotrebljiv link do pregleda prema pravilima projekta; prolazak testa ne zamenjuje vizuelni pregled niti dokazuje da ga je vlasnik odobrio.
- Za automatsko oružje proveri [kataloški rafal](../../../docs/KATALOG.md#dodavanje-priče) i posle prvog bljeska, sa ponavljanjem trzaja, prestankom paljbe i prelaskom u pad.

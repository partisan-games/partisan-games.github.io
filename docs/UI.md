# UI

Kako UI izgleda pokazuje [pages/ui.html](../pages/ui.html); ovde su pravila koja se na njoj ne vide. Vrednosti stilova su u [styles](../ui/styles.js) i [CSS-u](../ui/style.css).

## Odobravanje UI elemenata

- **Nov element.** Svaki nov UI element — brojač, tekst, indikator, dugme, obaveštenje, checkbox — traži prethodno izričito odobrenje vlasnika. Nalog za izmenu gameplay-a, završetak plana, planirana opcija ni prijava kvara („nema indikatora”) to ne odobravaju; do odobrenja se priprema samo logika, a vlasniku se pokazuje konkretan predlog.
- **Izmena teksta.** Isto važi za izmenu postojećih tekstova: uvoda, poruka, ishoda, natpisa dugmadi i opisa kontrola. Izuzetak je usklađivanje teksta sa promenjenim gameplay-om bez novih termina (npr. uklonjen tenk iz uvoda): radi se odmah i javlja vlasniku. Netačne i nedostajuće opise postojećih komandi agent ispravlja sam prema kodu, a za drugi taster iste radnje pita. Nalog da se tekstovi pređu ili pregledaju traži predloge, jedan po jedan, a ne izmenu (vlasnik).
- **Cilj** (`goal`) na početnom ekranu navodi samo cilj igre, najviše 80 znakova (`maxGoalLength` u [UI](../ui/UI.js)), bez saveta i bez mesta i godine, koje daje izveštaj (vlasnik).
- **Gde su tekstovi.** Tekstovi igara stoje u [scenes/texts.js](../scenes/texts.js), tekstovi zajedničkog UI-ja u [ui/texts.js](../ui/texts.js) (UI ne sme da uvozi igre), a [stranica tekstova](../pages/texts.html) ih prikazuje po igrama. Odobrene poruke džepa su „Allow this site to save data to use arcade tokens.” i „The machine swallowed your token. Try giving it a kick.”; bez žetona automat plaćene igre ne otvara igru: žeton odskoči, a umesto „INSERT COIN” na njemu tri sekunde stoji „No coins left. Come back tomorrow.”, isti tekst kao u prozoru igre otvorene linkom
- **Razvojne stranice**, kao [pages/ui.html](../pages/ui.html) i [katalog](../pages/catalog.html), nisu igra: njihove kontrole i tekstove agent bira sam, a vlasnik ih pregleda gotove. Vide se samo na lokalnom serveru (`data-dev`), kao i probni nivoi.

## Osnova i stilovi

- **Scena vodi, UI prikazuje.** Scena poseduje fazu i pravila; UI samo prikazuje stanje i prosleđuje akcije. Pauza, nastavak i ishod idu kroz scenu, ne kroz prikaz prozora.
- **Jedan stil.** Nedoslednost zajedničkog elementa rešava se u njegovom stilu, ne kopijom za jednu igru.
- **Vlasnik elementa.** Svaki DOM element i slušalac ima vlasnika koji ga uklanja pri gašenju.
- **Tema.** Podrazumevana tema je `ww2`: White dugmad i maslinasta ivica glavnih prozora; naslovna i novčanik uvek imaju ivicu WW2. Settings ima Volume i **UI style** (**Predefined, White, WW2**); Predefined prati temu igre, a izbor se pamti i odmah menja otvorene prozore i HUD.

## Prozori

- **Nišan** je svuda ista ikonica, `iconImages.sight` iz [icons.js](../core/io/icons.js), i za nišan na ekranu, ne nacrtan znak (vlasnik).
- **Izveštaj** pre igre (`reportText`, kucan kao na pisaćoj mašini) u prvom redu uvek ima mesto i vreme, sa godinom igre na kraju, u svakoj igri iz rata (vlasnik; proverava [test](../tests/unit/scenes/reportLength.test.js), a Moon Landing je van opsega), pa prazan red i oko dve kratke rečenice na engleskom, u sadašnjem vremenu i aktivu, koje postavljaju scenu i uvode u radnju („Tonight the prisoners break out.”), a ne pričaju kako se bitka završila. Datum je samo u zaglavlju. Izveštaj je samo istorija, bez imena likova, a zadatak je u cilju ispod njega (vlasnik); poruke tokom igre su uputstva.
- **Uvod** je kratko vojno naređenje: mesto i godina, pa zadatak vojnim izrazima, sa ciljem napada i objašnjenjem mesta koje igrač ne zna. Uzor: „Island of Vis, 1944. Your mission is to carry out a night amphibious assault on German positions on the island of Šolta and return safely to base.” Početni prozor ima samo Start, osim igara sa izborom režima ili aktera.
- **Pauza:** Main menu, Settings, Play again, Continue; Continue je uvek na dnu (vlasnik). **Ishod:** Main menu, Play again. **Greška:** samo meni. Gornje dugme vraća na glavni meni (zajednički `mainMenuButton` iz [UI](../ui/UI.js)), a donje potvrđuje ili nastavlja.
- **Fokus i Esc.** Centralni prozor dobija fokus i zadržava Tab; Start i Continue vraćaju fokus platnu. Esc tokom igre pauzira, a u prozorima ne radi ništa. Poruka se ne prikazuje dok je otvoren centralni prozor.
- **Simboli.** Ista radnja ima isti simbol u dugmetu i HUD-u ([icons](../core/io/icons.js)): pucanje 💥, udarac 👊, magija ✨, ručna bomba kašikara, avionska bomba svoja slika, municija slika metka.
- **Traka zdravlja i potisak.** Kad igra levo prikazuje brojke (preživeli, vreme), zdravlje i potisak stoje zajedno gore desno, potisak ispod zdravlja (vlasnik; [Kraljevo](../scenes/kraljevo/Main.js)).
- **Učitavanje.** Sajt ima jedan znak učitavanja, `.spinner` u [stilu](../ui/style.css), nacrtan u CSS-u da se okreće i dok priprema igre zauzima stranicu: veliki na sredini ekrana dok se učitava kod igre, a posle izbora providan preko izabrane slike ili umesto ikonice na Startu (vlasnik). Ostatak učitavanja pokriva uvodni prozor: igrač čita izveštaj i bira dok se nivo učitava iza njega; dugme Start je za to vreme onemogućeno, sa malim znakom učitavanja umesto ikonice (vlasnik, za sve igre). Slova izveštaja dobijaju svoje vreme odjednom i otkriva ih CSS animacija providnosti, ne JS tajmer, jer učitavanje zauzima glavnu nit i kucanje bi seckalo ([Report](../ui/Report.js)) ([pravilo](ARHITEKTURA.md)). U 3D igrama, osim na telefonu i tabletu, gde prozor zauzima skoro ceo ekran, za to vreme iza prozora kulja dim pomešan s maglom ([Haze](../ui/Haze.js)), koji se razilazi kad se nivo učita (vlasnik).

## Komande, tastatura i touch

- **Controls.** Jedna radnja je jedan red u Controls sa kratkim imenom i javnim tasterima; Esc se ne navodi. Ime radnje je jedno za sve igre, malim slovima, iz `uiTexts.controls` u [ui/texts.js](../ui/texts.js), a taster iz [keys.js](../core/io/keys.js); igra ne piše svoje ime radnje ni tastera.
- **Space** je skok kad lik skače, inače pucanje; izuzeci su npr. kočnica 3D tenka i desni igrač za dvoje (Enter).
- **Skriveni tasteri.** Trčanje je javno CapsLock, a levi Shift skrivena prečica; bočno kretanje je javno Q/E, a PageUp/PageDown skriveni. Skrivene tastere ne otkrivati.
- **Dodir.** Igre su pre svega za desktop. Na dodirnom ekranu igra koja se pauzira ima dugme pauze gore na sredini; ostala touch dugmad samo kad ih igra zatraži.
- **Položen telefon.** Na telefonu se igra položeno. Dok je telefon uspravan, poruka prekriva celu igru; uspravljanje pauzira igru, a polaganje je samo nastavlja, bez dugmeta.

## Naslovna i novčići

- **Brzina.** Slike kartica koriste WebP do 600 px sa zadatim dimenzijama i odloženim učitavanjem. Naslovna slika ima varijante po širini i visok prioritet. Animacija The Germans Advance ([Preview](../scenes/german-advance/Preview.js)) na telefonu i pri smanjenom kretanju učitava se na dugme. Na računaru se pokreće posle prikaza naslovne slike, svira dok je u kadru i kartica je vidljiva i staje pri ulasku u igru.
- **Kartica** ima naslov „Godina: Naslov”: godina u `.arcade-year`, a naslov je bitka, operacija ili mesto radnje, npr. „1941: Battle for Krupanj”. Starije ime može ostati podnaslov u `.arcade-subtitle`. Igre bez istorijske radnje nemaju godinu; žanr se ne prikazuje. Naslov važi samo za naslovnu.
- **Nova kartica** se pravi kopijom cele postojeće kartice, sa svim delovima otvora za novčić; `npm run check` javlja otvor bez `.arcade-slot-mouth`, u koji novčić upada.
- **Dugme kartice** stoji preko donjeg dela slike, sa malim razmakom od bočnih i donje ivice. Dugme **Preview** je gore levo.
- **Ubacivanje novčića.** Klik odmah pokreće učitavanje igre. Naslovna ostaje vidljiva tokom animacije, a posle nje igra prelazi na uvodni prozor čim se učita kod igre, dok se nivo učitava iza prozora. Ako ni kod igre nije stigao posle kratke pauze, prikazuje se spiner.
- **Preview** pokreće kratak utišan snimak igre u okviru postojeće kartice. Video se učitava na zahtev i staje kad se otvori drugi pregled ili uđe u igru.
- **Grupe:** **War Games** sa ratnim igrama, 2D i 3D zajedno, po vremenu radnje, i **Others** sa svim ostalim.
- **Pun ekran na telefonu:** igra ne traži pun ekran sama; [manifest](../manifest.webmanifest) sa `display: fullscreen` ga daje stranici dodatoj na početni ekran. Na ekranu na dodir naslovna to savetuje ([installHint](../ui/installHint.js)) po praksama [web.dev](https://web.dev/articles/promote-install): Apple dobija korake sa nacrtanim Safarijevim dugmićima (Share, a od iOS 26 meni „⋯” pored adrese → Add to Home Screen → Open as Web App), jer nema prozor za instalaciju, a mnogi ne znaju koje je dugme Share ([Apple](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios)), a Chromium dugme tek posle `beforeinstallprompt`. Zatvaranje saveta i odbijanje Chromeovog prozora se pamte, a ne prikazuje se kad je stranica otvorena sa početnog ekrana. Na računaru ostaje savet F11 pod Start.
- **Džep i žetoni** (**pocket**, **tokens**): novčanik je jedna komponenta ([Arcade](../ui/Arcade.js)), svuda ista, učitana pre igara ([homeArcade](../ui/homeArcade.js)); žeton se vrti samo u njemu.
- **Besplatno:** scene i animacije se gledaju, ne igraju; kartica im prikazuje **TRY**, bez žetona. Scena sa startnim prozorom to javlja geterom `free` [scene](../core/Scene.js). Igre bez startnog prozora su besplatne i kreću odmah, i pri direktnom linku i reloadu; džep to ne sme uslovljavati.
- **Naplata:** u igri sa startnim prozorom Start ili izbor režima naplaćuje jedan žeton, u 2D i 3D. Žetoni se vide samo na naslovnoj; dugmad uvodnih prozora ih ne prikazuju, a bez žetona su disabled, uz poruku zašto (vlasnik). Kartica zadržava izgled automata sa „INSERT COIN” i CSS žetonom, ali klik na nju samo otvara igru. Play again ponovo otvara startni prozor, čiji Start naplaćuje žeton kao prvu partiju.

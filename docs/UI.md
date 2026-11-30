# UI: odluke vlasnika

Kako UI izgleda pokazuje [pages/ui.html](../pages/ui.html); ovde su pravila koja se na njoj ne vide. Nove elemente i tekstove odobravati prema [DOCS](DOCS.md#odobravanje-ui-elemenata).

## Osnova

- Scena poseduje fazu i pravila; UI samo prikazuje stanje i prosleđuje akcije. Pauza, nastavak i ishod idu kroz scenu, ne kroz prikaz prozora.
- Nedoslednost zajedničkog elementa rešava se u njegovom stilu, ne kopijom za jednu igru.
- Svaki DOM element i slušalac ima vlasnika koji ga uklanja pri gašenju. Centralni prozor dobija fokus i zadržava Tab; Start i Continue vraćaju fokus platnu.

## Naslovna

- Sve dodato mora biti brzo: webp do 600 px sa `width`, `height` i `loading="lazy"`, bez pomeranja rasporeda, bez 3D scene i teške dekoracije.
- Novčanik je jedna komponenta ([Arcade](../ui/Arcade.js)), svuda isti, i učitava se pre igara ([homeArcade](../ui/homeArcade.js)). Žeton se vrti samo u novčaniku.
- Ispod naslova je animacija The Germans Advance ([Preview](../scenes/bitka/Preview.js)) (vlasnik, 2026-11-30): do učitavanja stoji slika, svira samo dok je u kadru i kartica vidljiva, gasi se pri ulasku u igru, a pri smanjenom kretanju ostaje mirna.
- Razvojne stranice i probni nivoi (`data-dev`) vide se samo na lokalnom serveru.

## Stilovi

- Podrazumevana tema je `ww2`: White dugmad i maslinasta ivica glavnih prozora. Naslovna i novčanik uvek imaju ivicu WW2.
- Settings ima Volume i **UI style** sa izborima **Predefined, White, WW2**; Predefined prati temu igre. Izbor se pamti i odmah menja otvorene prozore i HUD.
- Vrednosti su u [styles](../ui/styles.js) i [CSS-u](../ui/style.css).

## Prozori

- Uvod je jedna kratka rečenica zadatka; početni prozor ima samo Start, osim igara sa izborom režima ili aktera.
- Pauza: **Main menu, Settings, Continue, Play again**. Ishod: **Main menu, Play again**. Greška: samo meni.
- Esc tokom igre pauzira; u prozorima ne radi ništa. Poruka se ne prikazuje dok je otvoren centralni prozor.
- Ista radnja ima isti simbol u dugmetu i HUD-u ([icons](../core/io/icons.js)): pucanje 💥, udarac 👊, magija ✨, ručna bomba kašikara, avionska bomba svoja slika, municija slika metka.

## Komande, tastatura i touch

- Jedna radnja je jedan red u Controls sa kratkim imenom i javnim tasterima; Esc se ne navodi. Ime radnje je jedno za sve igre, malim slovima, iz `uiTexts.controls` u [ui/texts.js](../ui/texts.js), a taster iz [keys.js](../core/io/keys.js) (vlasnik, 2026-11-30); igra ne piše svoje ime radnje ni ime tastera. Netačne opise ispravljati prema kodu, a za drugi taster iste radnje pitati.
- <a id="skrivena-precica-za-trcanje"></a>Trčanje: javno CapsLock; levi Shift je skrivena prečica.
- <a id="skrivene-precice-za-bocno-kretanje"></a>Bočno kretanje: javno Q/E; PageUp/PageDown su skrivene. Skrivene tastere ne otkrivati.
- Igre su za desktop. Na dodirnom ekranu igra koja se pauzira ima dugme pauze gore na sredini; ostala touch dugmad samo kad ih igra zatraži.
- Na telefonu se sve igre igraju položeno. Dok je telefon uspravan, poruka prekriva celu igru; uspravljanje pauzira igru, a polaganje je samo nastavlja, bez dugmeta (vlasnik, 2026-11-30).

## Džep i žetoni

- Nazivi su **pocket** i **tokens**. Besplatne igre ne zavise od džepa.
- Odobrene poruke: „Allow this site to save data to use arcade tokens.” i „The machine swallowed your token. Try giving it a kick.”
- Naplativo dugme ima zlatan žeton sa zvezdom, bez cene; bez žetona je disabled, bez dodatne poruke. Kartice naslovne zadržavaju CSS žeton, a scene i animacije imaju TRY.

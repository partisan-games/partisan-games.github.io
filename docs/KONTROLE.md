# Kontrole

Polazište za objedinjavanje kontrola i igrivosti po vrstama aktera: šta igre sada rade različito i šta preporučuju proverene igre i smernice. Tasteri imaju jedan izvor, [keys](../core/io/keys.js), a raspored po vrsti aktera [inputLayouts](../core/io/inputLayouts.js).

## Stanje igara

Sve igre, po načinu upravljanja. Tasteri su u [keys](../core/io/keys.js), rasporedi po akteru u [inputLayouts](../core/io/inputLayouts.js), a spisak komandi koji igra prikazuje u [Controls](../ui/Controls.js). Prioritet je da se svaka igra cela igra samo tastaturom laptopa i samo dodirom na telefonu.

| Način | Igra | Akter | Kretanje | Nišan | Paljba | Druga radnja |
|---|---|---|---|---|---|---|
| Hoda i nišani | Crveni krst, Drvar, Rajlovac | vojnik, prvo lice | W/S hod, A/D u stranu, CapsLock trk, levi Shift čučanje, E skok | strelice, miš sa zaključanim pokazivačem, prevlačenje prstom; nišan se ne pomera sam (vlasnik) | Space, levi taster miša, kratak dodir | F uzima oružje (Crveni krst), Enter granata (Rajlovac) |
| | Bihać, Avatar | lik, treće lice | W/S hod, A/D okreću lik, CapsLock trk, E skok | strelice; kamera iza leđa | Space | — |
| Vozi i nišani | Kraljevo | tenk | W/S gas, A/D volan | ←→ kupola; kamera gleda kuda i cev | Space: drži i pusti | — |
| | Jablanica | top | — | A/D i ←→ okreću, W/S i ↑↓ cev | Space ili taster miša: drži i pusti | — |
| Vozi bez nišana | Dalmacija | oklopni automobil | strelice ili WASD | — | — | Space koči |
| | Ratweek | avion, 3D | strelice ili WASD po ekranu | — | Space | Enter rakete |
| | Franjo Kluz | Potez, 2D | ←→ brzina, ↑↓ visina | — | Space | Enter bomba |
| | Kozara | Potez, 3D | W nos gore, S nos dole, A/D naginjanje; ↑↓ gas | — | Space | Enter bomba |
| | Vis | avion odozgo | strelice ili WASD | — | Space | Enter bomba |
| | Šolta | čamac odozgo | ↑ gas, ←→ okret | — | Space | Enter raketa |
| | Krupanj | bombaš sa strane | strelice ili WASD | — | Space: drži i pusti za granatu | — |
| | Mesečevo sletanje | lender | strelice ili WASD | — | — | — |
| Nišani pokazivačem | Beograd | strelac u mestu | — | pokazivač (miš, tačpad, prst) | levi taster, dodir | desni taster granata |
| | Neretva | avioni iznad mosta | — | pokazivač | klik ili dodir na avion | — |
| | Oštrelj | mitraljez u mestu | — | miš sa zaključanim pokazivačem, prevlačenje | Space, levi taster, kratak dodir | — |
| Dva igrača | Sremski front, Trst | tenk sa strane | levi WASD, desni strelice | ↑↓ cev | levi Space, desni Enter: drži i pusti | — |
| | Ustanak | top ili minobacač | — | levi W/S, desni ↑↓ cev | levi Space, desni Enter: drži i pusti | — |
| | Vis, Trst | avion | isto | — | levi Space, desni Enter | levi Q, desni desni Shift |

Nemačko napredovanje nema igrača; to je prikaz bitke.

- **Tačpad** je isključen dok se drže tasteri, pa nišan pri kretanju ide na strelice; igre sa pokazivačem rade na tačpadu, jer se tada ne drži nijedan taster.
- **Drži i pusti** za domet je isti obrazac u Kraljevu, Jablanici, Krupnju, Sremskom frontu, Trstu i Ustanku.
- **Na dodiru** levi palac vozi prstenom koji nastaje gde dodirne levu polovinu ekrana i trči na njegovoj ivici; desno su dugmad, a čučanje je prekidač. Prevlačenje desnom polovinom okreće pogled vojnika iz prvog lica, kupolu tenka u Kraljevu i pogled oko vozila u Dalmaciji; vojnik puca i dugmetom iznad prstena, da nišani dok puca.
- **Laptop sa ekranom na dodir** ima obe vrste komandi odjednom (vlasnik): džojstik i dugmad stoje na ekranu, a tastatura i miš rade kad god ih igrač uzme. Igra koja zaključava miš nudi izbor na početku (vlasnik), jer dok je miš zaključan pregledač svaki prst prijavljuje na mestu miša: „Mouse controls” zaključava miš i nema komandi na ekranu, a „Screen controls” ih prikazuje, bez zaključavanja, i tastatura uz njih radi ([fpsControlChoice](../scenes/fpsControlChoice.js)). Spisak CONTROLS deli ugao sa džojstikom: vidi se dok je otvoren prozor, uvodni ili pauza, a džojstik dok se igra. Kad se komande na ekranu pokazuju, određuje [UI](UI.md#komande-tastatura-i-touch).
- **Odluke vlasnika:** nišan se nikad ne zaključava na metu, nema podešavanja brzine okretanja i ose Y, nego jedna razumna brzina za sve; kratak pritisak strelice pomera nišan fino, a držanje ga ubrzava do pune brzine ([KeyTurn](../core/gameplay/controllers/KeyTurn.js)), a stanje punjenja prikazuje traka u igri, ne dugme.
- **Otvorene ideje:** gamepad; promena tastera; strelice kao zamena za pokazivač u Beogradu, Neretvi i Oštrelju; naginjanje telefona za avion, kao u War Thunder Mobile; automatska paljba kad je meta u nišanu, kao u Call of Duty Mobile.

## Prakse iz drugih igara i smernica

- **Tenk: kamera vodi, kupola prati.** U World of Tanks miš pomera kameru i nišan, a kupola se okreće ka nišanu svojom brzinom; trup se vozi WASD-om nezavisno. Tenk bez kupole okreće trup kad nišan izađe iz ugla cevi. Preciznost raste kad tenk stoji. Tanki Online dodaje pogled okolo bez okretanja kupole (desni taster) i prelazak sa tastature na miš u svakom trenutku.
- **Avion se vodi tasterima, ne mišem (vlasnik).** Let mišem kao u World of Warplanes, gde se avion sam okreće ka kursoru, vlasnik je odbacio u Kozari: W diže nos, S ga spušta, A i D naginju, strelice menjaju gas, Space puca. Pušten, avion se sam vraća u vodoravan let.
- **Vojnik: kretanje u odnosu na kameru.** Savremene pucačine pomeraju lik u odnosu na kameru, a ne u odnosu na njegovo telo („tank controls”).
- **Kamera iz trećeg lica.** Jednostavnija kamera (fiksni ugao ili prvo lice) je bolja kad odgovara igri; igrač treba da može da je pomeri u granicama; zaklon se otkriva zracima pre nego što zakloni lik, a kamera ne sme stalno da skače oko geometrije.
- **Odziv.** Pritisak koji stigne malo pre nego što je akcija moguća čuva se kratko (input buffer), a skok je moguć i trenutak posle silaska sa ivice (coyote time); ubrzanje i kočenje zadaju se kao trajanje, pa se lako podešavaju.
- **Dodir.** Pokretni džojstik nastaje gde prst dodirne; levo kretanje, desno nišan, a dugme za paljbu krupno i blizu desnog palca; dugmad se prikazuju samo kad trebaju.
- **Pristupačnost.** Promena tastera za akcije, prekidač umesto držanja (trčanje, čučanje, paljba), osetljivost svake analogne ose podesiva bar ±50 %, bez dugog držanja, brzog lupanja i više tastera odjednom.

## Podrazumevane kontrole poznatih igara

Podrazumevani tasteri na računaru. LMB i RMB su levi i desni taster miša. Polja sa izvorom su potvrđena, a `?` znači da podrazumevani taster nije potvrđen. Ostalo su opšte poznati podrazumevani tasteri koje treba proveriti u igri pre nego što postanu argument za odluku.

### Pešadinac

| Igra | Kretanje | Okretanje i nišan | Paljba | Nišan kroz cev | Skok | Trk | Čučanje |
|---|---|---|---|---|---|---|---|
| Counter-Strike 2 | WASD | miš | LMB | RMB (snajper) | Space | Shift je hod | Ctrl |
| Valorant | WASD | miš | LMB | RMB | Space | Shift je hod | Ctrl |
| Call of Duty (Modern Warfare) | WASD | miš | LMB | RMB | Space | Shift | C |
| Battlefield 2042 | WASD | miš | LMB | RMB | Space | Shift | ? |
| Fortnite (treće lice) | WASD | miš | LMB | RMB | Space | Shift | Ctrl |
| PUBG | WASD | miš | LMB | RMB | Space | Shift | C |
| Apex Legends | WASD | miš | LMB | RMB | Space | Shift | Ctrl |
| Overwatch 2 | WASD | miš | LMB | RMB (sposobnost) | Space | — | Ctrl |
| Rainbow Six Siege | WASD | miš | LMB | RMB | nema skoka | Shift | C |
| Team Fortress 2 | WASD | miš | LMB | RMB (sposobnost) | Space | — | Ctrl |

### Tenk

| Igra | Vožnja | Kupola i nišan | Paljba | Druga radnja |
|---|---|---|---|---|
| [World of Tanks](https://worldoftanks.eu/en/content/guide/newcomers-guide/game_controls/) | WASD | miš; kupola prati nišan | LMB | Shift snajperski pogled |
| World of Tanks Blitz | levi džojstik | prevlačenje desnom stranom | dugme | — |
| [War Thunder](https://wiki.warthunder.com/controls) | W/S gas, A/D volan | miš | ? | Shift snajperski pogled ? |
| [Tanki Online](https://tankionline.com/en/help/howtostart/) | WASD ili strelice | **Z/X okreću kupolu**, C je centrira; miš kao izbor | **Space** | — |
| [Battlefield 2042](https://charlieintel.com/battlefield/best-battlefield-2042-keybinds-mouse-settings-138731) | WASD | miš | LMB | E ulaz i izlaz |
| Battlefield V | WASD | miš | LMB | RMB uveličanje |
| Enlisted | WASD | miš | ? | ? |
| Crossout | WASD | miš | LMB | — |
| Armored Warfare | WASD | miš | LMB | Shift snajperski pogled ? |
| GTA V (tenk) | WASD | miš | LMB | — |

### Avion

| Igra | Upravljanje | Nišan | Paljba | Bombe i rakete |
|---|---|---|---|---|
| [War Thunder, arkada](https://wiki.warthunder.com/Instructor/How_the_instructor_works) | miš pokazuje pravac, instruktor leti; tasteri kao zamena | miš | LMB | ? |
| [World of Warplanes](https://worldofwarplanes.eu/news/mouse-controls-explained/) | miš pokazuje pravac | miš | LMB | ? |
| [Battlefield 2042](https://www.ea.com/games/battlefield/battlefield-2042/tips-and-tricks/flying-vehicles) | WASD, miš; osa Y avionu podrazumevano obrnuta | miš | LMB | ? |
| Battlefield V | W/S gas, A/D skretanje, miš nagib | miš | LMB | ? |
| Enlisted | miš pokazuje pravac ? | miš | ? | ? |
| GTA V | W/S gas, A/D skretanje, miš | miš | LMB ? | ? |
| Star Wars: Squadrons | miš, W/S gas, A/D okretanje oko ose ? | miš | LMB | RMB ? |
| Ace Combat 7 | tasteri ili gamepad ? | — | ? | ? |
| IL-2 Sturmovik | džojstik; miš i tastatura kao zamena | — | ? | ? |
| Microsoft Flight Simulator | džojstik ili jaram; tastatura kao zamena | — | — | — |

Zaključak tabela: skok je svuda Space, paljba je LMB, a nišan miš. Samo Tanki Online ima nišan na tastaturi (Z/X) i paljbu na Space, uz miš kao izbor; to je jedini obrazac koji radi bez miša i tačpada.

## Igre bez miša

| Igra | Kako se igra bez miša | Izvor |
|---|---|---|
| Doom | strelice hodaju i okreću, Alt sa strelicom ide u stranu, Ctrl puca; visina nišana se sama namešta na metu | [Doom Wiki: Controls](https://www.doomwiki.org/wiki/Controls) |
| Tanki Online | WASD ili strelice voze, Z/X okreću kupolu, C je centrira, Space puca; visina i manji delovi mete nišane se sami; miš je izbor koji se menja u svakom trenutku | [kako početi](https://tankionline.com/en/help/howtostart/), [kontrole mišem](https://tankionline.com/en/?p=23700) |
| World of Tanks Blitz | dodir: nišan se prilepi uz metu kad joj se približi, a pametno samonišanjenje prati metu dok tenk vozi | [intervju sa razvojnim timom](https://gamesbeat.com/kablam-how-wargaming-tuned-world-of-tanks-blitz-for-mobile-gamers-interview) |
| World of Tanks | samonišanjenje drži nišan na sredini mete i za vreme vožnje | [Controls and Firing](https://worldoftanks.eu/en/content/guide/newcomers-guide/game_controls/) |
| Call of Duty Mobile | dodir: desna strana ekrana nišani, a u jednostavnom režimu oružje samo puca dok je meta u nišanu; vodiči ga smatraju manje preciznim | [Activision: kontrole](https://blog.activision.com/call-of-duty/2019-10/Getting-a-Grip-on-the-Call-of-Duty-Mobile-Controls) |
| War Thunder Mobile | dodir; avion se može voditi i naginjanjem telefona; potpune kontrole sa računara ne mogu se preneti na telefon | [vesti o avionima](https://wtmobile.com/news/open-beta-testing-of-aircraft-has-started) |
| FlightGear, Google Earth | strelice propinju i naginju avion; tastaturom je teško glatko upravljati, naročito pri poletanju i sletanju | [FlightGear priručnik](https://flightgear.sourceforge.net/manual/next/en/getstart-ench5.html) |

Zajedničko: bez miša igra radi kad leva ruka vozi, desna nišani tasterima, a palac puca, i kad igra pomaže pri nišanu (visina, prilepljivanje uz metu), jer taster ne nišani precizno kao miš.

## Izvori

| Izvor | Šta potvrđuje |
|---|---|
| [World of Tanks: Controls and Firing](https://worldoftanks.eu/en/content/guide/newcomers-guide/game_controls/) | kupola prati nišan, tenk bez kupole okreće trup, preciznost u mestu |
| [Tanki Online: kontrole mišem](https://tankionline.com/en/?p=23700) | pogled bez okretanja kupole, prelaz tastatura–miš |
| [War Thunder wiki: How the Instructor Works](https://wiki.warthunder.com/Instructor/How_the_instructor_works) | miš zadaje pravac, instruktor upravlja avionom |
| [Wikipedia: Tank controls](https://en.wikipedia.org/wiki/Tank_controls) | kretanje u odnosu na lik nasuprot kretanju u odnosu na kameru |
| [GDC: 50 Camera Mistakes (John Nesky)](https://gdcvault.com/play/1020460/50-Camera) i [Unreal: Six ingredients for a dynamic third person camera](https://www.unrealengine.com/tech-blog/six-ingredients-for-a-dynamic-third-person-camera) | pravila kamere iz trećeg lica, zaklon pre zaklanjanja |
| [Input buffering, coyote time](https://tooster.itch.io/chapter-01/devlog/560384/input-buffering-coyote-time) | čuvanje pritiska i milost posle ivice; praktičarski zapis, ne standard |
| [Apple HIG: Game controls](https://developer.apple.com/design/human-interface-guidelines/game-controls) i [Virtual dual-stick usability](https://gamedeveloper.com/design/virtual-dual-stick-controls-usability) | kontrole na ekranu prema situaciji, dva džojstika |
| [Xbox Accessibility Guideline 107: Input](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107) | promena tastera, prekidač umesto držanja, osetljivost ±50 % |

# Dokumentacija

Zajednička osnova za razvoj 2D i 3D igara, sa istorijski zasnovanim sadržajem. Pokretanje projekta opisuje [README](../README.md).

Podela uloga i ograničenja agenata stoje u [pravilima projekta](../AGENTS.md): Codex radi art i stavlja ga u katalog, a Claude programsku logiku i povezivanje sa igrom.

Browser (probe, Playwright, Chromium) agent pokreće samo uz odobrenje vlasnika. Velike testne serije, buildovi i paralelni browseri traže posebno izričito odobrenje, sa unapred navedenim obimom i opterećenjem; priprema za komit i ranija dozvola za ciljane testove ne daju ga.

Lokalni Blender 4.5.1 LTS je u `C:\Program Files\Blender Foundation\Blender 4.5\blender.exe` (provereno sa `--version`). Ako ga `Get-Command` ili pretraga foldera ne pronađu, proveriti Windows registar instaliranih programa i navedenu putanju pre zaključka da alat nije dostupan.

## Gde pripada znanje

| Oblast | Autoritativno mesto | Sadržaj |
|---|---|---|
| Istorija | [Istorijski izvori](ISTORIJA.md) | Činjenice sa izvorima: vojske, periodi, područja, jedinice, vozila, avioni i oružje. Slike i poreklo su u [references/ww2-yu](references/ww2-yu/). |
| Uniforme | [Mapa uniformi](UNIFORME.md) | Obavezna vizuelna referenca za nemački 2D i 3D art, jedan unos po uniformi. |
| Konteksti igara | [KONTEKST](KONTEKST.md) | Okvir, priča, pravila, protivnici i prihvaćeni izbori svake igre. |
| Ugao 2D arta | [Indeks prikaza](../assets/images/armies/index.csv) | Oznake za izbor bočnih, gornjih i drugih prikaza, uz same slike. |
| Art | [ART](ART.md) | Pravila izrade, pripreme i povezivanja arta. |
| Statistike modela | [STATISTIKE](STATISTIKE.md) | Stvarni podaci tenkova, vozila, aviona, brodova i topova, kao izvor vrednosti u kodu. |
| Arhitektura | [ARHITEKTURA](ARHITEKTURA.md) | Odgovornosti zajedničkog engine-a, obrasci i ograničenja. |
| UI | [UI](UI.md) | Odobravanje elemenata i tekstova, prozori, komande, naslovna i novčići. |
| Provere | [TESTING](TESTING.md) | Komande, pokrivenost i ograničenja provera. |
| Katalog | [KATALOG](KATALOG.md) | Upotreba kataloga i dodavanje priča za blokove. |
| Otvoreni poslovi | [PLAN](PLAN.md) | Jedini plan, po sekcijama. |

## Pojmovnik

Vlasnikovi nazivi koji se koriste u razgovoru, a nisu očigledni iz koda.

| Naziv | U kodu | Gde |
|---|---|---|
| Jablanica, Battle for Jablanica | scena `cannon`, adresa `#jablanica` | [Kontekst igre](KONTEKST.md#battle-for-jablanica) |
| Krupanj, Battle for Krupanj | scena `bunker`, adresa `#krupanj` | [Kontekst igre](KONTEKST.md#battle-for-krupanj) |
| Atom, gradivni blok | Samostalan deo od kog sastavljamo igre; nije naziv klase | [Gradivni blokovi](ARHITEKTURA.md#gradivni-blokovi) |
| Akter, lik | Vojnik, vozilo, avion ili drugi učesnik: telo, prikaz i upravljač | [Gradivni blokovi](ARHITEKTURA.md#gradivni-blokovi) |
| Telo, prikaz, upravljač | [Body](../core/gameplay/bodies/Body.js); sprite ili model; kontroler iz `core/gameplay/controllers/` | [Gradivni blokovi](ARHITEKTURA.md#gradivni-blokovi) |
| Osnovna stanja | `idle`, `move`, `attack`, `dead` | [Standardna stanja](ARHITEKTURA.md#standardna-stanja-aktera) |
| Pad, olupina | `falling` obuhvata pad i poleganje; `dead` ostavlja olupinu na tlu, što nije uklanjanje objekta | [Život objekta](ARHITEKTURA.md#stanje-vreme-i-život-objekta) |
| Atlas, sprite tabla; kadar | Slika sa mrežom poza; kadar je jedno polje, ne cela slika | [ART](ART.md#2d-akteri) |
| Sidrište; linija oslonca | Tačka kadra vezana za položaj objekta; linija na kojoj čizme, točkovi ili trup naležu na tlo | [ART](ART.md#2d-akteri) |
| Tragovi rata, rekviziti bojišta | Olupine, poginuli i drugi nepokretni elementi ambijenta | [Pali borci i olupine](ART.md#pali-borci-i-olupine) |
| Katalog | [pages/catalog.html](../pages/catalog.html) i `catalog/`, ranije Storybook | [KATALOG](KATALOG.md) |
| Priča, pozornica | Unos u `catalog/stories/`; `Stage2D`/`Stage3D` | [KATALOG](KATALOG.md) |
| Avionče | [FighterBomber](../core/gameplay/bodies/aircraft/FighterBomber.js) | Vis |
| Kraljica | Boss, najjači protivnik nivoa; u Visu He 111 ([AttackPlane](../core/gameplay/bodies/aircraft/AttackPlane.js) vrste `boss`) | Vis |
| Vojnici sa strane | Telo [SideSoldier](../core/gameplay/bodies/soldiers/SideSoldier.js) i prikaz [SideSoldierSprite](../core/actor/soldiers/SideSoldierSprite.js), zajednički za sve igre sa strane | Ustanak, Franjo Kluz, Za Trst, Neretva, Krupanj, The Germans Advance |
| Vojnici spreda | Telo [FrontSoldier](../core/gameplay/bodies/soldiers/FrontSoldier.js) i prikaz [FrontSoldierSprite](../core/actor/soldiers/FrontSoldierSprite.js), zajednički za sve igre spreda | Neretva, Otpisani, Drvar |
| Kuća-bunker | [Bunker](../core/objects/Bunker.js) sa [mitraljescem](../core/gameplay/bodies/soldiers/MachineGunner.js) u prozoru; betonski bunker Za Trst je drugo telo ([Bunker](../core/gameplay/bodies/artillery/Bunker.js)) | Krupanj, Ustanak |
| Minobacač | [Mortar](../core/gameplay/bodies/artillery/Mortar.js); [posada](../core/gameplay/bodies/soldiers/CannonCrew.js) je zaseban akter | Ustanak |
| Poljski top | [FieldGun](../core/gameplay/bodies/artillery/FieldGun.js) | katalog |
| Potez | [Potez](../core/gameplay/bodies/aircraft/Potez.js) | Franjo Kluz |
| Tenkić | [Tank](../core/gameplay/bodies/vehicles/Tank.js), isto telo za igrača i neprijatelje | Tenkići, Za Trst |
| Kamenko, Balonko, Laveni | Kože `STONE`, `DISCO` i `LAVA` u [Avatar.js](../core3d/actor/characters/Avatar.js) | Avatar |

## Kako zapisujemo znanje

- **Jedno mesto.** Svaka činjenica ili odluka ima jedno autoritativno mesto; ostali dokumenti linkuju do njega. Osoba koja vodi projekat u dokumentaciji je vlasnik projekta.
- **Šta pišemo.** Trajne odluke sa razlogom i bitnim ograničenjem, pravila, istorijske tvrdnje sa izvorom i kontekstom. Pišemo po temi, u sadašnjem vremenu.
- **Šta ne pišemo.** Datirane zapise i dnevnik rada (`npm run check` ih odbija u `docs/*.md`; datirani dokazi, ako su potrebni, idu u [references](references/)), opise već ugrađenih scena, odbačene pokušaje, datume odluka, spiskove klasa i metoda, brojeve igara i testova i druge podatke koji zastarevaju promenom koda. Ako je merenje nužno za razumevanje ograničenja, linkovati dokaz, ne prepisivati rezultat.
- **Pravila igre** pišu se rečima u odeljku igre u [KONTEKST-u](KONTEKST.md). Brojevi (dometi, trajanja, šteta, broj protivnika) žive samo u kodu, a odeljak linkuje fajl koji ih drži; ista izmena mehanike menja i odeljak.
- **Izvori.** Online izvor koji korisnik dostavi ili koji sadržajno konsultujemo upisuje se u lokalnu bazu teme: URL, ključne reči, šta potvrđuje, ograničenja i postoji li lokalna kopija; odbačeni izvor sa razlogom. Pre nove pretrage proveriti postojeći indeks, za nemačke uniforme [IZVORI](references/ww2-yu/nemacke-uniforme/IZVORI.md).
- **Pre i posle rada.** Pre rada pročitati relevantnu istorijsku temu i ugovor sistema koji se menja. Posle rada dopuniti postojeći zapis; nov fajl samo za samostalnu temu. HTML stranice stoje van `docs`.
- **Ime igre** je ono sa njene kartice u [glavnom indeksu](../index.html). Tehnički ID, folder i klasa mogu biti stariji; ne koristiti ih kao ime igre u dokumentima i naslovima provera.

## Čistoća repozitorijuma

Repozitorijum čuva ono što služi igri i daljem razvoju; nije arhiva rada. Odbačene pokušaje, stare promptove, sirove odgovore alata, privremene zapisnike i duplikate ne zadržavati. Izvornici, skripte pripreme i metapodaci ostaju dok služe potrošaču ili konkretnoj razvojnoj potrebi. Pre uklanjanja proveriti zavisnosti, a posle uskladiti skripte, metapodatke i linkove. Istorijski izvori koji potkrepljuju sadržaj igre nisu istorija rada.

## Jedan plan

Otvoreni poslovi, nerešeni nalazi, ideje i preostali pregledi vode se samo u [PLAN-u](PLAN.md), po sekcijama; ne u zasebnim planovima, matičnim dokumentima ni README-u. PLAN se čuva u gitu i ne briše se ni kad je prazan. Statusi su `📋 TODO`, `🔄 In progress` i `⛔ Blocked`.

Stavka se uklanja kada je dogovorena celina gotova, a potrebne provere izvršene ili izričito odložene; vlasnikov naknadni pregled nije uslov osim kad ga je tako postavio. Pri uklanjanju se korisne odluke i ograničenja prenose u matični dokument, a linkovi se usklade. Sekcija bez stavki se briše, a ID-jevi se ne koriste ponovo. Nepokrenute provere ne predstavljati kao izvršene.

## Pravilo za umetnost

Art i zvukovi su obavezan deo igre i planiraju se zajedno sa radnjom. Placeholder nije konačan art; pre izrade proveriti postojeće resurse. Postojeći art u `assets` je [istorijski prihvaćen](KONTEKST.md#prihvaćen-art-projekta), ali prihvaćen izvor nije automatski gotov crtež za igru. Pravila izrade su u [ART-u](ART.md), a izbori pojedine igre u njenom [kontekstu](KONTEKST.md).

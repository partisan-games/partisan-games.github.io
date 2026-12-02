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
| Dorada 3D likova | [3D-DORADA](3D-DORADA.md) | Geometrija, tekstura, pokreti koje Mixamo nema i provera rigovanih likova. |
| Statistike modela | [STATISTIKE](STATISTIKE.md) | Stvarni podaci tenkova, vozila, aviona, brodova i topova, kao izvor vrednosti u kodu. |
| Arhitektura | [ARHITEKTURA](ARHITEKTURA.md) | Odgovornosti zajedničkog engine-a, obrasci i ograničenja. |
| UI | [UI](UI.md) | Odobravanje elemenata i tekstova, prozori, komande, naslovna i novčići. |
| Provere | [TESTING](TESTING.md) | Komande, pokrivenost i ograničenja provera. |
| Katalog | [KATALOG](KATALOG.md) | Upotreba kataloga i dodavanje priča za blokove. |
| Otvoreni poslovi | [PLAN](PLAN.md) | Jedini plan, po sekcijama. |
| Nazivi iz razgovora | [POJMOVNIK](POJMOVNIK.md) | Vlasnikovi nazivi i gde su u kodu. |

## Kako zapisujemo znanje

- **Jedno mesto.** Svaka činjenica ili odluka ima jedno autoritativno mesto; ostali dokumenti linkuju do njega. Osoba koja vodi projekat u dokumentaciji je vlasnik projekta.
- **Šta pišemo.** Trajne odluke sa razlogom i bitnim ograničenjem, pravila, istorijske tvrdnje sa izvorom i kontekstom. Pišemo po temi, u sadašnjem vremenu.
- **Šta ne pišemo.** Datirane zapise i dnevnik rada (`npm run check` ih odbija u `docs/*.md`; datirani dokazi, ako su potrebni, idu u [references](references/)), opise već ugrađenih scena, odbačene pokušaje, datume odluka, spiskove klasa i metoda, brojeve igara i testova i druge podatke koji zastarevaju promenom koda. Ako je merenje nužno za razumevanje ograničenja, linkovati dokaz, ne prepisivati rezultat.
- **Pravila igre** pišu se rečima u odeljku igre u [KONTEKST-u](KONTEKST.md). Brojevi (dometi, trajanja, šteta, broj protivnika) žive samo u kodu, a odeljak linkuje fajl koji ih drži; ista izmena mehanike menja i odeljak.
- **Izvori.** Online izvor koji korisnik dostavi ili koji sadržajno konsultujemo upisuje se u lokalnu bazu teme: URL, ključne reči, šta potvrđuje, ograničenja i postoji li lokalna kopija; odbačeni izvor sa razlogom. Pre nove pretrage proveriti postojeći indeks, za nemačke uniforme [IZVORI](references/ww2-yu/nemacke-uniforme/IZVORI.md).
- **Pre i posle rada.** Pre rada pročitati relevantnu istorijsku temu i ugovor sistema koji se menja. Posle rada dopuniti postojeći zapis; nov fajl samo za samostalnu temu. HTML stranice stoje van `docs`.
- **Ime igre** je ono sa njene kartice u [glavnom indeksu](../index.html). Tehnički ID igre je ujedno njen folder u `scenes/` i adresa (`#kraljevo`), bez preusmerenja, i nosi kanonsko ime mesta ili događaja (`kraljevo`, `jablanica`, `krupanj`); stariji ID koji to još nije preimenuje se svuda, a do tada se ne koristi kao ime igre u dokumentima i naslovima provera.

## Čistoća repozitorijuma

Repozitorijum čuva ono što služi igri i daljem razvoju; nije arhiva rada. Odbačene pokušaje, stare promptove, sirove odgovore alata, privremene zapisnike i duplikate ne zadržavati. Izvornici, skripte pripreme i metapodaci ostaju dok služe potrošaču ili konkretnoj razvojnoj potrebi. Pre uklanjanja proveriti zavisnosti, a posle uskladiti skripte, metapodatke i linkove. Istorijski izvori koji potkrepljuju sadržaj igre nisu istorija rada.

## Jedan plan

Otvoreni poslovi, nerešeni nalazi, ideje i preostali pregledi vode se samo u [PLAN-u](PLAN.md), po sekcijama; ne u zasebnim planovima, matičnim dokumentima ni README-u. PLAN se čuva u gitu i ne briše se ni kad je prazan. Statusi su `📋 TODO`, `🔄 In progress` i `⛔ Blocked`.

Stavka se uklanja kada je dogovorena celina gotova, a potrebne provere izvršene ili izričito odložene; vlasnikov naknadni pregled nije uslov osim kad ga je tako postavio. Pri uklanjanju se korisne odluke i ograničenja prenose u matični dokument, a linkovi se usklade. Sekcija bez stavki se briše, a ID-jevi se ne koriste ponovo. Nepokrenute provere ne predstavljati kao izvršene.

## Pravilo za umetnost

Art i zvukovi su obavezan deo igre i planiraju se zajedno sa radnjom. Placeholder nije konačan art; pre izrade proveriti postojeće resurse. Postojeći art u `assets` je [istorijski prihvaćen](KONTEKST.md#prihvaćen-art-projekta), ali prihvaćen izvor nije automatski gotov crtež za igru. Pravila izrade su u [ART-u](ART.md), a izbori pojedine igre u njenom [kontekstu](KONTEKST.md).

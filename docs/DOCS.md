# Dokumentacija

Zajednička osnova za razvoj 2D i 3D igara, sa istorijski zasnovanim sadržajem. Pokretanje projekta opisuje [README](../README.md), a uloge agenata i ovlašćenja za art i kodiranje [pravila projekta](../AGENTS.md).

## Gde pripada znanje

| Oblast | Autoritativno mesto | Sadržaj |
|---|---|---|
| Tenkovi | [Tenkovi](../pages/enciklopedija.html#tenkovi) i [oklopna vozila](../pages/oklopna.html), podaci u [tanks](../data/theatre/tanks.json) i [armoredVehicles](../data/theatre/armoredVehicles.json) | Tenkovi, tankete, samohodni topovi i oklopna vozila svih vojski na jugoslovenskom ratištu, sa izvorima i napomenama o neutvrđenim tipovima. |
| Ratni oklop i plen iz 1945. | [Istorijski podaci o oklopu](../data/theatre/ww2ArmoredEvidence.json) i [oklopni vozovi](../data/theatre/armoredTrains.json) | Ratni podaci o jedinicama i popis zaplenjenih modela i varijanti. Popis plena sam po sebi ne dokazuje učešće u bici. |
| Avioni | [Enciklopedija](../pages/avioni.html), podaci u [aircraft](../data/theatre/aircraft.json), istraživanje u [avijaciji](references/ww2-yu/avijacija/README.md) | Avioni svih vojski na jugoslovenskom ratištu, i oružje koje puca napred, municija i bombe svakog 3D aviona, sa izvorima. |
| Brodovi | [Enciklopedija](../pages/brodovi.html), podaci u [ships](../data/theatre/ships.json), istraživanje u [mornarici](references/ww2-yu/mornarica/README.md) | Brodovi Mornarice NOVJ, njihovih protivnika i saveznika na Jadranu, sa izvorima. |
| Statistike modela | [STATISTIKE](STATISTIKE.md) | Stvarni podaci tenkova, vozila, aviona, brodova i topova, kao izvor vrednosti u kodu. |
| Oznake | [Oznake](../pages/oznake.html), podaci u [insignia](../data/theatre/insignia.json) | Oznake i zastave: nemačke oznake jedinica sa predmeta iz zbirki, zastave brigada i zastave i znaci zaraćenih strana. |
| Igre | [IGRE](IGRE.md) i `scenes/<igra>/README.md` | Zajednička pravila igara: istorijska vernost i glavni izvori, pejzaži i godišnja doba. Okvir, priča, pravila, protivnici, prihvaćeni izbori i istorija pojedine igre, sa izvorima, su u README-u njenog foldera; slike i poreklo su u [references/ww2-yu](references/ww2-yu/). |
| Art | [ART](ART.md) | Pravila izrade, pripreme i povezivanja arta; [mapa uniformi](ART.md#mapa-uniformi), obavezna referenca za nemački i partizanski art. |
| Ugao 2D arta | [Indeks prikaza](../assets/images/armies/index.csv) | Oznake za izbor bočnih, gornjih i drugih prikaza, uz same slike. |
| Izvor 3D modela | [3d-assets-history](references/3d-assets-history.md) | Bitan izvor (vlasnik): istorijski tačni modeli za štampu, prvo mesto za traženje novog vozila, oružja ili aviona; spisak pregledanog, upotreba u Jugoslaviji i stanje uvoza. |
| Obrada 3D | [OBRADA-3D](OBRADA-3D.md) | Optimizacija i ispravke preuzetih modela i drveće. |
| Likovi 3D | [LIKOVI-3D](LIKOVI-3D.md) | Priprema za Mixamo, dorada rigovanih likova i pokreti koje Mixamo nema. |
| Optimizacija | [OPTIMIZACIJA](OPTIMIZACIJA.md) | Standard za učitavanje, izvršenje, crtanje i algoritme, sa smernicama za 3D prikaz. |
| Arhitektura | [ARHITEKTURA](ARHITEKTURA.md) | Odgovornosti zajedničkog engine-a, obrasci i ograničenja. |
| Kontrole | [KONTROLE](KONTROLE.md) | Kontrole svih igara po vrsti aktera i prakse drugih igara, sa izvorima, kao osnova za njihovo objedinjavanje. |
| UI | [UI](UI.md) | Odobravanje elemenata i tekstova, prozori, komande, naslovna i novčići. |
| Provere | [TESTING](TESTING.md) | Komande, pokrivenost i ograničenja provera. |
| Katalog | [KATALOG](KATALOG.md) | Upotreba kataloga i dodavanje priča za blokove. |
| Otvoreni poslovi | [PLAN](PLAN.md) | Jedini plan agenata, po sekcijama. |
| Nazivi iz razgovora | [POJMOVNIK](POJMOVNIK.md) | Vlasnikovi nazivi i gde su u kodu. |

## Kako zapisujemo znanje

- **Jedno mesto.** Svaka činjenica ili odluka ima jedno autoritativno mesto, po tabeli iznad; ostali dokumenti linkuju do njega. Ista tvrdnja na dva mesta je greška i kad je drugačije sročena: kad se zapisi raziđu, agent ne zna kom da veruje. Pre upisa se pretraži tema (`grep`) i menja postojeći zapis umesto da se doda nov; nađen dupli zapis ostaje samo na autoritativnom mestu, a drugo dobija link. Osoba koja vodi projekat u dokumentaciji je vlasnik.
- **Uloge fajlova.** Dokument u `docs/` drži činjenice i odluke teme. Veština drži postupak, korake rada, i linkuje pravila iz dokumenata umesto da ih prepisuje. `.claude/CLAUDE.md` i [AGENTS.md](../AGENTS.md) su ulaz: podela uloga, linkovi i nekoliko zamki koje svaki agent mora znati pre čitanja; ostalo linkuju.
- **Šta pišemo.** Trajne odluke sa razlogom i bitnim ograničenjem, pravila i istorijske tvrdnje sa izvorom i kontekstom, po temi i u sadašnjem vremenu.
- **Opis koda ne pišemo.** Šta kod radi, njegov tok, funkcije, parametre i sadržaj fajlova kaže sam kod; prepričan opis prvi zastareva i vodi agenta na pogrešan trag, a bez njega agent čita kod. Dokument sme da linkuje fajl kao ulaz u temu. Razlog koji kod ne može da kaže ide u komentar uz taj kod; u dokument ide kad važi za više mesta ili za rad van koda: vlasnikove odluke, istorijski izvori, alati poput Blendera i zamke čiji uzrok nije vidljiv u kodu.
- **Šta ne pišemo.** Datirane zapise i dnevnik rada (`npm run check` ih odbija u `docs/*.md` i veštinama; datirani dokazi, ako su potrebni, idu u [references](references/)), opise već ugrađenih scena, odbačene pokušaje, datume odluka, spiskove klasa i metoda i broj igara ili testova.
- **Brojevi.** Konfiguracija, vrednosti koje kod zadaje (dometi, trajanja, šteta, broj protivnika, parametri skripti), stoji samo u kodu, a tekst linkuje fajl koji je drži. Obični brojevi, kao stvarne mere ili izmereni rezultat, mogu da stoje u tekstu (vlasnik). Podaci po stavci (statistike mašina, spiskovi modela, merenja pojedinog modela) žive u `data/` ili u README-u modela, a dokument kaže samo gde su i šta polja znače, kao [STATISTIKE](STATISTIKE.md).
- **Pravila igre** pišu se rečima u README-u foldera igre (`scenes/<igra>/README.md`); ista izmena mehanike menja i odeljak.
- **Oznaka vlasnika.** „(vlasnik)” stoji samo uz odluku koju je vlasnik zaista izrekao, izjavnom rečenicom, nikad uz agentovu ideju. Kasniji rad takvu oznaku brani kao odluku, pa lažna oznaka čuva grešku; kad se test ili kod sudari sa oznakom vlasnika, prvo proveriti da je odluka stvarna.
- **Izvori.** Online izvor koji korisnik dostavi ili koji sadržajno konsultujemo upisuje se u lokalnu bazu teme: URL, ključne reči, šta potvrđuje, ograničenja i postoji li lokalna kopija; odbačeni izvor sa razlogom. Pre nove pretrage proveriti postojeći indeks, za nemačke uniforme [IZVORI](references/ww2-yu/nemacke-uniforme/IZVORI.md).
- **Pre i posle rada.** Pre rada pročitati relevantnu istorijsku temu i ugovor sistema koji se menja. Posle rada dopuniti postojeći zapis; nov fajl samo za samostalnu temu. HTML stranice stoje van `docs`.
- **Ime igre** je ono sa njene kartice u [glavnom indeksu](../index.html). Tehnički ID igre je ujedno njen folder u `scenes/` i adresa (`#kraljevo`), bez preusmerenja, i nosi kanonsko ime mesta ili događaja (`kraljevo`, `jablanica`, `krupanj`). Stariji ID koji to još nije preimenuje se svuda, a do tada se ne koristi kao ime igre u dokumentima i naslovima provera.

## Jedan plan

- **Samo PLAN.** Otvoreni poslovi, nerešeni nalazi, ideje i preostali pregledi agenata vode se samo u [PLAN-u](PLAN.md), po sekcijama, a ne u zasebnim planovima ni matičnim dokumentima. PLAN se čuva u gitu i ne briše se ni kad je prazan.
- **Zaštita zajedničkog plana.** Neposredno pre izmene pročitati tekući PLAN i sačuvati njegov tačan sadržaj za poređenje. Menjati samo konkretne redove ili ciljanu sekciju do njenog stvarnog sledećeg naslova; ne zamenjivati raspon do udaljenog naslova poput „Ideje za kasnije”, jer između mogu stajati tuđe stavke. Ako se fajl u međuvremenu promenio, ponovo ga pročitati i primeniti usku izmenu na novu verziju.
- **Obavezno poređenje sadržaja.** Posle izmene uporediti sa sačuvanim tekućim sadržajem sve sekcije izvan nameravanog obima: moraju ostati neizmenjene. Provera ID-jeva, naslova i linkova nije dovoljna, jer red tabele može ostati dok je sadržaj stavke obrisan. Nestanak ili promena nepovezane stavke prekida završavanje posla; vratiti samo sopstvenu neželjenu izmenu, sačuvati tuđe izmene i ponoviti poređenje.
- **README je vlasnikov.** Njegove beleške u README-u nisu plan agenata; agent menja README samo na vlasnikov nalog (vlasnik).
- **Šta ulazi.** Samo posao koji je vlasnik zatražio ili prihvatio; agentova ideja se prvo predlaže u razgovoru. „Stavi u TODO” znači PLAN. Vlasniku se ne upisuju zadaci (pregledi, provere, izbori), osim kad ih sam naloži. Mogućnosti koje vlasnik navede sa upitnikom ili sa „možda” upisuju se kao otvorene ideje koraka, bez oznake čije su, nikad kao čekiran korak ili odluka.
- **Samo koraci.** Plan ima korake i pravila rada, bez tabele odluka i istorije: odluka postaje korak, obim ili pravilo, ili izlazi iz plana, a odbačena ideja se briše.
- **Statusi** su `📋 TODO`, `🔄 In progress` i `⛔ Blocked`. Status se menja dok rad teče, u istom odgovoru: 🔄 kad korak počne, a kad se završi, korak se uklanja ili dobija napomenu o onome što ostaje.
- **Zatvaranje.** Stavku zatvara agent kad je uradi i napiše test koji igra scenu; test se pokreće u pripremi komita (vlasnik). Vlasnikovo igranje i osećaj igre nisu uslov, osim kad ga je vlasnik tako postavio. Stavka koja čeka Codexov art ostaje otvorena. Nepokrenute provere ne predstavljaju se kao izvršene.
- **Sitnice.** Vizuelna nesavršenost koju igrač ne primećuje, kao stopalo koje klizne nekoliko centimetara, ne otvara nove krugove popravki: javlja se jednom rečenicom i stavka se zatvara.
- **Posle uklanjanja.** Korisne odluke i ograničenja prenose se u matični dokument, a linkovi se usklade. Sekcija bez stavki se briše, a ID-jevi se ne koriste ponovo; `npm run check` javlja svaki zaostali link na obrisanu stavku.

## Rad agenata

- **Odgovor** vlasniku ima najviše dve rečenice, oko 280 znakova, i jednu stvar: jedan nalaz, predlog ili pitanje; duže poruke ne čita, ni završni izveštaj posle dugog rada. Detalji idu u plan ili dokument, uz link.
- <a id="globalno-resavanje"></a>**Globalno rešavanje.** Kad se problem potvrdi na jednom mestu, pregledati ceo projekat za isti uzrok i sve njegove potrošače. Ispravku sprovesti na svim pogođenim mestima, kroz zajednički deo kad deli isti ugovor. Različite namene rešiti uz njihove postojeće ugovore. Stavku zatvoriti kada su obuhvaćena sva pogođena mesta, a provere pokrivaju njihove različite načine upotrebe.
- **Pitanja.** Ne pita se ono što prati postojeći pristup projekta ili izvor, kao rasturanje metaka po istorijskom procentu pogodaka, ni ono na šta je vlasnik već odgovorio; kad nešto proglasi nebitnim, to se odmah uklanja. Autor, izvor i licenca modela su nebitni, jer je deo modela vlasnik sam pravio.
- **Prijavljen kvar ponašanja.** Agent prati svaki put kojim stanje stiže do simptoma, i ono što kod pamti iz ranijih okvira (zapamćen pritisak, zastavica, red čekanja), a ne samo ulaz u trenutku greške. Put se ne odbacuje zbog vlasnikovog opisa šta je pritiskao, nego tek kad ga kod isključi.
- **Istorija** ([postupak](../.agents/skills/history-research/SKILL.md)). Istorijski detalji (naoružanje, mesta oružja, bombe, uniforme, oznake) uzimaju se iz izvora i navode u kodu ili dokumentu; u nedoumici se traže podaci, a gde ih nema, procena se označava kao procena. Ponašanje prati stvarno, na primer sva oružja aviona pucaju zajedno. Realističnost je podrazumevani izbor: kad agent bira između dva rešenja, bira realističnije, a ne ono uobičajeno u drugim igrama (vlasnik).
- **Izmena podataka.** Skript koji prepisuje fajl iz `data/` najpre ga celog pročita, pa piše u `<fajl>.new`, proveri da se parsira i tek onda ga premesti preko starog: `open(p, 'w')` pre čitanja prazni fajl, a izmene posle poslednjeg komita nema odakle vratiti osim iz zapisa razgovora.
- <a id="bez-smeca"></a>**Bez smeća i istorije** (vlasnik). Projekat čuva samo ono što se sada koristi: gotov model, sliku, kod i važeće pravilo. Ne čuvaju se recepti i skripte za jedan model, zahtevi generatoru, mere i hashovi izrade, rezervne kopije, probe, stare verzije ni opisi kako je nešto nastalo; istoriju čuva git. Ko nešto takvo napravi, briše ga kad posao završi.
- **Pouke** agent upisuje samo u javne dokumente projekta i skilove, ne u svoju privatnu memoriju (vlasnik).
- **Plan se čita iznova** (vlasnik). Na svaki pomen plana agent ponovo učitava [PLAN](PLAN.md), jer ga vlasnik menja tokom razgovora; ranije pročitana verzija nije osnov za odgovor ni za rad.
- **Sam i redom.** Agent radi sam: pozadinske agente, paralelne recenzente i dodatne krugove provere pokreće samo kad ih vlasnik zatraži, a inače ih predlaže sa okvirnom cenom. Prednost imaju ciljana pretraga, delimično čitanje i najjeftinija provera koja rešava pitanje.
- **Samostalan rad** („nastavi sam”) ne staje dok ne istekne zadato vreme ili ne ponestane stavki za agenta. Agent uzima sledeću stavku [PLAN-a](PLAN.md) po njegovom redosledu. Kad mu zatreba vlasnikova odluka, bira najoprezniju opciju koja se lako vraća, sprovodi je i u stavci je zapisuje kao odluku agenta koja čeka vlasnika. Stavka koja bez vlasnika ne može dalje dobija `⛔ Blocked` i jedno pitanje, pa agent prelazi na sledeću. Pitanje nikad ne završava rad: vlasniku se piše jednom, na kraju, samo ono što čeka njega. Da rad ne stane ni kad agent ipak završi odgovor, vlasnik ga pokreće sa `/loop <instrukcija>`; agent tu petlju ne zaustavlja dok god ima sledećih stavki, ni kad jedna čeka vlasnika (vlasnik).
- **Izgled lika u igri traži izričitu potvrdu** (vlasnik). Zamena tela, uniforme ili odeće likova u igri, i kada je resurs spreman i stavka plana ga traži, uvodi se tek kad vlasnik izričito potvrdi izgled u katalogu; agent pre povezivanja šalje link i čeka „da”. Primer: italijanski branioci Jablanice na nemačkom lowpoly telu izgledali su kao Nemci.
- **Plan je posao agenta.** U [PLAN](PLAN.md) ne ide ništa što radi vlasnik: ni pregled, ni provera, ni izbor; ono što ostane posle agentovog dela vlasnik dobija u odgovoru, a ne kao stavku (vlasnik).
- **Browser** (probe, Playwright, Chromium). Vlasnik je trajno odobrio da agent sam pokreće lokalne provere potrebne za konkretan zadatak, uključujući vizuelne, funkcionalne i audio-provere, bez ponovnog pitanja. Podrazumevano koristi jedan lokalni pregledač i najmanji smislen obim provere.
- **Snimci.** Trajno odobrenje lokalnih provera uključuje potrebne snimke pregledača za proveru arta i ponašanja. Za odvojene rendere iz Blendera potrebno je posebno odobrenje. Ono što može da se izmeri proverava se na pravom modelu (kosti, okviri, razmaci).
- **Testovi.** Vlasnik je trajno odobrio: „uvek pokreći kada ti treba”. Agent piše i sam pokreće testove i druge izvršne provere potrebne za svoj zadatak, tokom rada i posle ispravke, bez ponovnog traženja odobrenja. Počinje ciljanim proverama, a obim širi kada promene, padovi ili nerešene sumnje to opravdavaju; pune serije i build pokreće kada su potrebni. Posle prolaza ne ponavlja iste provere bez razloga. Važe [trajanje i granice provera](TESTING.md#trajanje-provera).
- **Komit** ([postupak](../.agents/skills/commit-prep/SKILL.md)) se pravi samo na vlasnikov izričit zahtev, i samo ono što je tražio; plan, spremnost ili ranije odobrenje nisu zahtev. „Uradi komit” znači `git add -A` i komit odmah, bez provera; `npm run verify` prethodi komitu kad vlasnik to kaže („pusti verify pa komituj”). Komit obuhvata sve izmene radnog stabla, i vlasnikove sopstvene, kao beleške u README-u. Pre komita se u `git status` proverava da svaki nov fajl stoji kao `??`: `M` na fajlu koji je trebalo da bude nov znači da je prepisan postojeći.

### Okruženje

- **Blender** 4.5.1 LTS je u `C:\Program Files\Blender Foundation\Blender 4.5\blender.exe` (provereno sa `--version`). Ako ga `Get-Command` ili pretraga foldera ne pronađu, proveriti Windows registar instaliranih programa i ovu putanju pre zaključka da alat nije dostupan.
- **Python** na ovoj mašini ispisuje u cp1252, pa `print` teksta sa č, ć, š, ž ili đ puca posle upisa fajla, iako je fajl gotov; rezultat se proverava sa `grep` ili uz `PYTHONIOENCODING=utf-8`.
- **Python na Windows-u** u tekstualnom režimu (`open(p, 'w')`) piše kraj reda CRLF, pa ceo fajl postaje izmenjen u radnom stablu; fajl projekta se otvara sa `newline='\n'`, a `git ls-files --eol | grep w/crlf` pokazuje propuste.
- **Skripta koja menja više fajlova** piše se u fajl, sa proverom svakog nalaženja, a ne u heredoc ljuske, gde se navodnici, `\'` i `${...}` kvare. Posle pada proveriti koje su izmene već upisane.
- **Nov fajl** se pravi alatom koji odbija da prepiše nepročitan fajl, ne sa `cat >`, koji tiho prepiše postojeći.

## Čistoća repozitorijuma

Repozitorijum čuva ono što služi igri i daljem razvoju; nije arhiva rada. Odbačeni pokušaji i njihovi promptovi, sirovi odgovori alata, privremeni zapisnici i duplikati se ne zadržavaju. Izvornici, skripte pripreme i metapodaci ostaju dok služe potrošaču ili konkretnoj razvojnoj potrebi. Pre uklanjanja proveriti zavisnosti, a posle uskladiti skripte, metapodatke i linkove. Istorijski izvori koji potkrepljuju sadržaj igre nisu istorija rada.

## Pravilo za umetnost

- Art i zvukovi su obavezan deo igre i planiraju se zajedno sa radnjom. Placeholder nije konačan art; pre izrade proveriti postojeće resurse.
- Postojeći art u `assets` je [istorijski prihvaćen](IGRE.md#prihvaćen-art-projekta), ali prihvaćen izvor nije automatski gotov crtež za igru.
- Pravila izrade su u [ART-u](ART.md), a izbori pojedine igre u README-u njenog foldera.
- Licence i poreklo arta i zvukova vode se u zapisima resursa; u odgovorima, predlozima i dokumentima se ne pominju.

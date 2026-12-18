# Igre

Pravila zajednička svim igrama. Tema, okvir, pravila i istorija pojedine igre su u README-u njenog foldera (`scenes/<igra>/README.md`), rečima, bez brojeva iz koda ([kako zapisujemo](DOCS.md#kako-zapisujemo-znanje)); tehnički obrasci u [ARHITEKTURA](ARHITEKTURA.md), a poslovi u [PLAN-u](PLAN.md). Igre su poređane po vremenu radnje; naslov je ime sa kartice, a u zagradi ime iz razgovora kad se razlikuje. „Nivo” u razgovoru može značiti celu igru, a „etapa” deo unutar nje; kad razlika utiče na posao, razjasniti je pre izmene.

## Zajednička pravila

### Prihvaćen art projekta

Sav postojeći art u `assets` je istorijski prihvaćen: ne tražiti ponovnu istorijsku proveru ni odobrenje pri njegovom korišćenju, a nova istraživanja ne otvaraju ponovo to prihvatanje. Za novu grafiku važi [pravilo za umetnost](DOCS.md#pravilo-za-umetnost).

Partizani nose prepoznatljivu partizanku ili triglavku, ne okruglu kapu ili beretku. Odozgo se kapa čita kao izdužena maslinastozelena kapa po sredini glave, sa suženim krajevima, pregibom i kosom sa obe strane; zvezda se iz tog ugla ne vidi. To je izbor grafike projekta, ne tvrdnja da su svi partizani nosili istu kapu.

U svakom nivou u kom se bore partizani oko 20–25% boraca su žene (vlasnik), u 3D nivoima [3D partizanke](../core3d/actor/derived/ww2/PartisanWomen.js), a u 2D [zajednički art](../core/actor/soldiers/partisanWomenArt.js). Bez partizanki ostaju Ustanak, jer strelac koji zauzme mesto palog posluge dobija crtež muške posluge, i Šolta, jer partizanke nemaju crtež odozgo (vlasnik).

### Sastav igara

Novi akteri ulaze tek na izričit izbor vlasnika. Battle for Krupanj ne dobija nove aktere, a Uprising in Montenegro i Syrmian Front ostaju fino podešeni dvoboji. Nove frontalne likove vlasnik prvo bira u katalogu; frontalnu pešadiju dele Battle of the Neretva i Liberation of Belgrade, a godišnje doba ograničava izbor po nivou (šinjel je samo zimski).

**Prikaz igrača** u igri za jednog igrača (vlasnik): zdravlje ili energija uvek gore desno, a poeni i ostalo (municija, vreme, snaga hica) gore levo, u najviše dva reda. Protivnički šef stoji gore u sredini. Sa dva igrača drugi igrač je gore desno. Zajedničke trake (`healthBar`, `powerBar`) igra crta u svom bloku; zajednički kod ne stavlja svoje trake na ekran.

**Težina.** Svaki nivo je uravnotežen: prosečan igrač, kako ga igra bot ([bot](../scripts/bot.js)), pobeđuje u trećini do dve trećine partija (vlasnik). Prosečan igrač su sve taktike bota zajedno, svaka sa istim brojem partija (vlasnik). Nivo van tog raspona dobija nove vrednosti i novo merenje. Težina se ne podešava zdravljem čoveka iznad 100: niko ne podnosi duplo više pogodaka, to je varanje (vlasnik); podešavaju se neprijatelji i okolnosti. Prioritet su statistike vozila i oružja (oklop, zdravlje, šteta, domet, brzina paljbe) verne izvorima: pretežak nivo prvo dobija manje neprijatelja ili lakše okolnosti, a statistika se menja samo unutar onoga što je realno, na primer nišanjena paljba sporija od najveće brzine paljbe (vlasnik: treba naći balans). Agent sam podešava i ponovo meri svaki nivo dok ne uđe u raspon, bez pitanja po koraku (vlasnik). Bot pokreće partije u zasebnim procesima, na svim jezgrima osim dva, a svaki proces zauzme oko 300 MB: nikad ne pokreći više merenja u isto vreme (vlasnik, 2026-12-18), jer su četiri istovremena merenja na 20 partija zauzela oko 80 procesa i preko 20 GB memorije. Bot zato pušta partije sekundu jednu za drugom i svaka čeka dok ne bude bar 4 GB slobodne memorije. Prekinuto merenje ostavlja svoje partije da rade dalje, pa ih posle prekida zaustavi.

**Trajanje.** Pobeda u nivou traje bar oko 2 minuta igre, mereno botom bez uvoda i menija (vlasnik). Izuzeci: Krupanj ostaje kakav je, Sremski front sme da bude brz duel, Mesečevo sletanje se ne meri, a Neretva se pobeđuje posle 130 s, bez treće etape; Crvenom Krstu pobeda traje dovoljno, a kratki porazi dolaze od otkrivanja (vlasnik).

**Redosled na naslovnoj.** War Games idu hronološki, po godini i mesecu događaja iz istorije igre (vlasnik); mesec se ne prikazuje. Igre bez jednog datuma dobijaju mesec kad počinju (vlasnik): Partisan Railway oktobar 1942, kad Vrhovni štab stiže u vagone na Oštrelju; Partisan Squadron oktobar 1944, kad odred eskadrile stiže na Vis, odmah posle Operation Ratweek; Syrmian Front oktobar 1944; Trieste Operation mart 1945, iz Like 20. marta.

### Istorijska vernost

Istorija je izvor ideja i ukus igre, ne presudno merilo izbora. Oružje koje su imali Nemci mogli su imati i partizani, kao plen; takav izbor se ne naziva anahronizmom ni slobodom igre, a mesto i vreme nivoa ne pomeraju se da bi neprijatelji ili oružje odgovarali zapisu. Realnija mogućnost ulazi u PLAN kao otvorena ideja. Izgled i boje i dalje prate istoriju. Izveštaj uvodnog prozora počinje redom sa mestom i vremenom nivoa, pa praznim redom (vlasnik). Igra počinje blizu akcije: avion je već u vazduhu, bez poletanja, a prvi neprijatelj je na par kilometara, ne posle dugog praznog preleta, i kad bi stvarne razdaljine to tražile (vlasnik).

**Nemačke uniforme** se biraju iz [slikovne mape](ART.md#mapa-uniformi), a obrazloženja i ograničenja dokaza su u [istraživačkim beleškama](references/ww2-yu/nemacke-uniforme/istrazivanje.md). Opšti spisak jedinica ili projektni crtež ne potvrđuju određeni komplet u konkretnoj bici.

Pre izbora odrediti **period, područje i sukobljene strane** konkretnog nivoa. Za novog protivnika ili opremu zapisati **naziv i varijantu → ko je koristi → kada i gde → ulogu i naoružanje → izvor i stepen pouzdanosti → vezani asset i primenu u igri**. Ako podatak nije poznat, procenjuje se po srodnim tipovima i označava kao procena (vlasnik).

Kontekst nivoa izvodi se iz istraženog događaja: **istorijski događaj → mesto i datum → jedinice i protivnici → potvrđena oprema → priča i ciljevi → teren, građevine i pozadina bitke**. Naziv mesta, priču i art pozadine ne određivati pre te provere. Fotografije, karte i opisi predela služe za izgled terena i naselja u odgovarajućem periodu; scenske pojedinosti koje izvori ne potvrđuju jasno odvojiti kao umetničku rekonstrukciju.

Za nivo sa tenkovskom borbom prvo pronaći gde i kada su jugoslovenski partizani stvarno učestvovali u odgovarajućoj borbi, zatim proveriti jedinice, ulogu i modele oklopnih vozila na obe strane. Samo pominjanje tenka u operaciji ne dokazuje tenkovski okršaj; ako igra prikazuje duel tenkova, proveriti i takav susret. Prihvaćen art ili opšti katalog opreme nisu zamena za dokaz njenog prisustva u konkretnoj bici.

Nepotvrđene pojedinosti postojećih nivoa (artiljerija Ustanka, nemački avioni nad Visom, beogradska ilegala u Otpisanima, primarni izvori za Jablanicu, plovila i protivnik na Šolti) vlasnik smatra nebitnim za igru; ne istraživati ih bez novog razloga.

Odvojiti istorijsku upotrebu, vizuelnu interpretaciju i vlasnikovo prihvatanje arta. Prihvaćen postojeći asset ne traži ponovnu proveru, ali sam po sebi ne dokazuje da je svaka njegova upotreba primerena svakom periodu, području i strani. Novo pitanje o kontekstu ne otvara ponovo odobrenje izgleda postojećeg arta.

Dokaz upotrebe proveravati u pouzdanom izvoru za konkretan kontekst, prvenstveno primarnom kada je dostupan. Razlikovati datum događaja od datuma izvora, model od varijante i potvrđenu činjenicu od zaključka. Izvore, citate i poreklo slika držati povezane sa zapisom; neslaganja ostaju vidljiva. Ne predstavljati galeriju ili sliku makete kao dokaz ratne upotrebe.

Brzina, šteta, učestalost pojavljivanja i druga podešavanja igre vode se kao balans, odvojeno od istorijskih karakteristika. Novi zapis dodati po predmetu ili jedinici kada postoji dovoljno podataka; izvorne zbirke ispod ostaju dokazni materijal, bez prepisivanja svih podataka u više kataloga.

U nivoe ulaze samo tenkovi, tankete, samohodni topovi, oklopna vozila i avioni koji su od aprila 1941. do maja 1945. bili na tlu Jugoslavije, kod bilo koje vojske, i po tom spisku se proverava svaki novi model. Tipovi sa ratišta su u [tenkovima](../pages/enciklopedija.html#tenkovi), [oklopnim vozilima](../pages/oklopna.html) i [avionima](../pages/avioni.html#avioni), a prioritetni izvor za izbor oružja je [Oružje NOB](#oruzje-nob). Kamioni koji su prevozili trupe po vojskama i izvorima su u [prevozu trupa kamionima](references/ww2-yu/prevoz-trupa-kamionima.md).

<a id="oruzje-nob"></a>

**Oružje NOB.** Prioritetni referentni izvor projekta po odluci vlasnika. [Originalni dokument](references/ww2-yu/oruzje-nob/Oružje-NOB.docx) sačuvan je bez izmena; njegova tabela je prepisana u zapise [infantryWeapons](../data/theatre/infantryWeapons.json), a ljudima je prikazuje [enciklopedija](../pages/naoruzanje.html). Prepis prenosi tekst izvornika, bez istorijskih ispravki, dopunjavanja ili ujednačavanja naziva i kalibara. Pri izmeni izvora obnoviti prepis iz njega, ne održavati dve nezavisne verzije podataka. Autor i bibliografija nisu navedeni u izvornoj tabeli. Kolona „Zemlja” nije raspored opreme po stranama, jedinicama i periodima konkretnog nivoa: tabela te podatke ne sadrži. Za tu primenu važe pravila ovog odeljka. Broj metaka prenet je kao u izvorniku, bez pretpostavke o značenju svih varijanti zapisa.

**Glavni izvori za bitke i kontekst nivoa:**

- [Drugi svjetski rat u Jugoslaviji — šablon](https://sh.wikipedia.org/wiki/%C5%A0ablon:Drugi_svjetski_rat_u_Jugoslaviji) — glavni ulazni indeks: od njega započeti traženje relevantne teme, pa nastaviti ka konkretnom događaju i njegovim izvorima.
- [Bandenkampf in Jugoslawien 1941–1945](references/ww2-yu/bandenkampf/README.md) — pregled svih 472 objava foto-bloga o nemačkim snagama u Jugoslaviji: datum, mesto, jedinice, vozila, naoružanje, uniforma i operacija; polazište za nemačke protivnike nivoa.
- [Lista osovinskih operacija u Jugoslaviji](https://sh.wikipedia.org/wiki/Lista_osovinskih_operacija_u_Jugoslaviji) — pregled operacija, trajanja, područja i sukobljenih snaga.
- [Napadi na garnizone Nezavisne Države Hrvatske](https://sh.wikipedia.org/wiki/Napadi_na_garnizone_Nezavisne_Dr%C5%BEave_Hrvatske) — izbor garnizonskih borbi i veza ka pojedinačnim događajima i njihovim izvorima.
- [Bitke Narodnooslobodilačke vojske Jugoslavije — kategorija](https://sh.wikipedia.org/wiki/Kategorija:Bitke_Narodnooslobodila%C4%8Dke_vojske_Jugoslavije) — dodatni indeks za izbor događaja; pregledati i sve potkategorije, a istorijske tvrdnje proveriti u literaturi pojedinačnih članaka.

Ovo su pregledni, sekundarni izvori i polazište za detaljnije istraživanje. Za izabrani nivo pratiti članak o konkretnom događaju i njegovu literaturu, ratne izveštaje, monografije jedinica, karte i fotografije kada su dostupni. Za ključne tvrdnje sačuvati tačnu referencu i stranicu/odeljak uz kontekst konkretnog nivoa; ne prepisivati cele spiskove ovde niti pretpostavljati da je oprema opšteg učesnika bila prisutna u svakoj njegovoj borbi. Neslaganja i nepotvrđene pojedinosti ostaju označeni do razrešenja.
- [Kategorija zaseda u NOB-u](https://sh.wikipedia.org/wiki/Kategorija:Zasede_u_Narodnooslobodila%C4%8Dkoj_borbi) — polazište za igre zaseda.

Kategorija je polazište, ne potvrda činjenica svih članaka; isti članak u više grana nije više različitih događaja. Istraživanje neizabranih operacija nije automatski nalog za pravljenje nivoa.

### Pejzaži mesta

Pozadine su **omaž mestima**, sa izgledom iz Drugog svetskog rata, bez rekonstrukcije konkretne bitke. Sažimanje udaljenosti, izbor običnih oštećenih kuća, rovova i polomljenog drveća jesu umetnička rekonstrukcija; nisu dokaz dokumentovanog razaranja tih objekata niti prisustva jedinica iz igre na tom položaju. Isto važi za raspored kuća, ljudi, oštećenja i rovova.

| Mesto | Prepoznatljivo i izvor | Smernica za istorijski izgled |
|---|---|---|
| Bihać | Una i sedreni slapovi; Kapetanova kula, četvorougaono kameno telo koje se sužava naviše i četvorovodni krov. [Zavod USK: opis i fotografija kule](https://www.kulturnonaslijedjeusk.ba/bs/clanak/historijska-gradevina-kapetanova-kula-u-bihacu/19); [Grad Bihać: znamenitosti](https://www.bihac.org/sadrzaj/znamenitosti/5); [NP Una: ilustracije slapova](https://npuna.com/wp-content/uploads/2020/03/Izleti-i-edukativne-avanture-u-NP-Una.pdf). | Kulu ne mešati sa susednim crkvenim zvonikom. Spoj kule i većih slapova je sažet omaž Pounju, ne tvrdnja da je Štrbački buk uz kulu. Brošura NP dostupna kroz indeks pretraživača, direktni PDF pri proveri vraća 404; nije sačuvan niti u celini pregledan. |
| Sutjeska | Šumoviti masivi Zelengore, kanjon Sutjeske i stenoviti Maglić; [Turistička organizacija RS](https://visitsrpska.org/en/national-park-sutjeska/) opisuje njihov međusobni položaj i vidikovce. | Šumu i kanjon sačuvati kao glavni motiv; nisu svi vrhovi u jednom stvarnom bočnom kadru. Bez posleratnog spomen-kompleksa na Tjentištu. |
| Užice | Đetinja sa tri strane opkoljava stenoviti greben Starog grada; grad se širi u kotlinu. [TO Užice: Stari grad](https://www.turizamuzica.org.rs/stari-grad/). | Tvrđava je rušena 1863, dakle u ratu prikazati stare ostatke, ne zamišljeni očuvani srednjovekovni zamak ili današnju rekonstrukciju; bez savremenog visećeg mosta i solitera. |
| Neretva | Klisura i porušena železnička konstrukcija kod Jablanice. [Muzej: istorija mosta](https://muzej-jablanica.com/ba/bs/memorijalni-kompleks/most); [ratna fotografija iz marta 1943, MRNJ preko Znaci](https://znaci.org/fotografija.php?br=11150). | Original iz 1888. srušen je 1943; kasniji nemački most srušen je 1968. za film. Današnja fotografija memorijala nije pouzdan uzor prvobitne konstrukcije. Fotografija 11150 potvrđuje strmo oborenu rešetku i kameni oslonac, ne ceo bočni izgled; ne dopunjavati ga kopiranjem filmskog mosta. Bez muzeja, izloženog voza i modernog prelaza. |
| Drvar | Kotlina i prirodna pećina u litici, korišćena za Vrhovni štab početkom 1944; [Opština Drvar](https://www.opstinadrvar.net/titova-pecina/). | Motiv je prirodni otvor iznad naselja. Sadašnja muzejska uređenja i pristupne konstrukcije nisu dokaz ratnog izgleda; drvenu baraku dodavati samo uz odgovarajući ratni snimak, inače je izostaviti. |
| Kozara | Povezani niži grebeni, kose i usečene potočne doline; [NP Kozara: reljef](https://npkozara.com/reljef/). | Obliji šumoviti predeli razlikuju je od kamenitog Maglića. Bez posleratnog spomenika, muzeja i uređenog platoa Mrakovice. |
| Sremski front | Ravničarski prostor Srema i odbrambeni rovovi; istorijski kontekst fronta i literature naveden je [u istoriji](../scenes/syrmian-front/README.md#sremski-front-oktobar-1944--april-1945). Front traje od kraja oktobra 1944. do 12. aprila 1945 ([Ministarstvo odbrane](https://www.mod.gov.rs/lat/10820/proboj-sremskog-fronta-10820)), pa daje jesenji i prolećni ambijent. [TO Vojvodine](https://vojvodina.travel/atrakcije/spomen-obelezje-sremski-front-adasevci/) locira mesto proboja kod Adaševaca i Bosuta. | Raspored rovova je umetnička rekonstrukcija, ne prepis savremene muzejske postavke. [Ministarstvo odbrane](https://www.mod.gov.rs/lat/1214/ministar-odbrane-polozio-venac-na-spomen-kompleksu-sremski-front-1214) datira memorijal u osamdesete godine: memorijal i autoput izostaviti. |
| Beograd | Greben tvrđave na ušću Save u Dunav, iznad ravnice; [JP Beogradska tvrđava: istorija](https://www.beogradskatvrdjava.co.rs/историја-београдске-тврђаве/?lang=la). | Kalemegdan i ušće smestiti iza suve obale za borbu; bez Novog Beograda i savremenih mostova. Pobednik sme biti mali prepoznatljiv detalj: [postavljen je 1928](https://www.beogradskatvrdjava.co.rs/споменик-победник/), pa zabrana posleratnih spomenika ne obuhvata njega. |
| Batina | Dunav i lesni obronci Banskog brda. | Most je iz 1974 ([Proleksis](https://proleksis.lzmk.hr/11330/)), a spomenik i kompleks su posleratni ([TZ Baranje](https://tzbaranje.hr/wp-content/uploads/2019/10/Fantasticna-Baranja-HR.pdf)): izostaviti ih. |
| Grahovo | Grahovsko polje, krečnjački obod i kamena naselja uz brda ([geografska studija naselja Nikšića](https://maticacrnogorska.me/wp-content/uploads/2020/10/MATICA-br.-83-jesen-2020.pdf)). | Savremeni spomen-park nije ratni motiv. |
| Vilusi | Krška zaravan, uvale, suvozidi i kamena seoska domaćinstva ([ista studija](https://maticacrnogorska.me/wp-content/uploads/2020/10/MATICA-br.-83-jesen-2020.pdf)). | Razlikovati od širokog polja. |
| Okolina Nikšića | Široko polje sa planinskim obodom i raštrkanim kamenim selima; Grahovo i Vilusi pripadaju nikšićkom srezu 1941 ([Istorijski zapisi](https://istorijskizapisi.me/wp-content/uploads/2022/04/12-N-Perosevic-129-142.pdf)). | To ne potvrđuje artiljerijski dvoboj u svakom prikazanom ambijentu. |

### Godišnja doba ratnih ambijenata

Godišnje doba se određuje prema datumu izabrane bitke i određuje scenografiju i uniforme: zimsku ili letnju opremu iz [mape uniformi](ART.md#mapa-uniformi). Vegetacija, sneg po visini i stanje tla umetnička su rekonstrukcija sezone, ne dokaz vremena konkretnog dana.

| Ambijent | Vremenski oslonac | Smer za art |
|---|---|---|
| Sutjeska | Bitka maj–jun 1943; reka i dolina između Zelengore i Maglića ([Hrvatska enciklopedija](https://enciklopedija.hr/clanak/sutjeska-rijeka), [Parkovi Dinarida](https://parksdinarides.org/nacionalni-park-sutjeska/)). | Kasno proleće: sveža zelena šuma i vlažne obale. Sutjeska je glavni motiv reke u kanjonu; naglašen visok vodostaj traži vlasnik, ne predstavlja potvrđeno hidrometrijsko merenje iz 1943. |
| Neretva | Prelaz kod Jablanice početkom marta 1943, u okviru zimsko-prolećnih borbi ([Muzej](https://www.muzej-jablanica.com/ba/bs/?catid=9%3Ainfo&id=167%3Asruseni-most&view=article), [SABH, str. o Neretvi](https://sabh.hr/wp-content/uploads/2021/05/Glas_broj_56.pdf)). | Kraj zime i rano proleće: gole listopadne grane, prigušena trava i vlažno tlo; sneg je na brdima i planinama u pozadini, kao na fotografiji [Četnici i Nemci na Neretvi](https://commons.wikimedia.org/wiki/File:%C4%8Cetnici_i_Nemci_na_Neretvi.jpg), a u dolini reke sa prelaskom mosta vidi se tek malo snega (vlasnik). |
| Drvar | Napad 25. maja 1944 ([primarni dokument i napomena iz Zbornika](https://www.znaci.org/00001/4_12_4_70.htm)). | Kasno proleće: razvijeno zeleno lišće, jasna pećina i oštećeno selo. |
| Kozara | Ofanziva jun–jul 1942 ([NP Kozara](https://npkozara.com/bitka-na-kozari/)). | Početak leta: pune zelene šume; lokalna zgarišta nisu jesenje boje celog pejzaža. |
| Bihać | Oslobođenje 4. novembra 1942 ([dokumentarna zbirka](https://znaci.org/00003/501.pdf)). | Kasna jesen; dosadašnja varijanta ostaje upotrebljiva u tom okviru. |
| Užice | Slobodna teritorija krajem septembra i tokom jeseni 1941 ([Narodni muzej Užice](https://nmuzice.org.rs/ужичка-република-1941/)). | Jesen; ne pretpostavljati da je svaka slika baš sa Kadinjače ili iz određenog dana. |

Za Sremski front i Batinu važi ranije potvrđen jesenji/prolećni niz. Grahovo, Vilusi i okolina Nikšića prate postojeći okvir nivoa; gde konkretan sukob/dan nije utvrđen, ne izmišljati precizan datum da bi se opravdala paleta.

### Najava bojišta

Na početku svake runde Uprising in Montenegro i Syrmian Front kratko prikazuju mesto i proveren period na engleskom, u postojećem prostoru za poruke; Uprising in Montenegro je spaja sa najavom prvog poteza. Tekst je u podacima mesta [Ustanka](../scenes/uprising/Battlefield.js) i [Sremskog fronta](../scenes/syrmian-front/battlefields.js), a provera perioda ispod prethodi svakoj izmeni. Najava prati vreme igre i miruje u pauzi. Izbor pejzaža ne tvrdi da se na tom mestu vodio prikazani dvoboj.


[Ministarstvo odbrane](https://www.mod.gov.rs/lat/10820/proboj-sremskog-fronta-10820) potvrđuje Sremski front od 21. oktobra 1944. i proboj 12. aprila 1945, pa najave navode oktobar 1944. odnosno april 1945. [SABA RH](https://sabh.hr/spomen-na-batinsku-bitku/) datira Batinsku operaciju u 11–29. novembar 1944; najava navodi mesec, bez tvrdnje da scena prikazuje određeni dan.

Za Grahovo, Viluse i okolinu Nikšića najave navode samo 1941. [Nenad Perošević, *Nikšićki srez u ustanku 13. jula i antifašističkoj borbi (jul–decembar 1941)*, str. 133–134 i 137–138](https://istorijskizapisi.me/wp-content/uploads/2022/04/12-N-Perosevic-129-142.pdf#page=5), potvrđuje julske borbe i jesenji nastavak borbi u srezu. Godina povezuje ambijent sa potvrđenim periodom; slika i artiljerijski dvoboj ne dokazuju rekonstrukciju određenog dana ili pojedinačne borbe.

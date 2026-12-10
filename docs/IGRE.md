# Igre

Dogovorena tema, okvir i pravila svake igre, rečima, bez brojeva iz koda ([kako zapisujemo](DOCS.md#kako-zapisujemo-znanje)). Istorijske činjenice sa izvorima su u [ISTORIJA](ISTORIJA.md), tehnički obrasci u [ARHITEKTURA](ARHITEKTURA.md), a poslovi u [PLAN-u](PLAN.md). Igre su poređane po vremenu radnje; naslov je ime sa kartice, a u zagradi ime iz razgovora kad se razlikuje. „Nivo” u razgovoru može značiti celu igru, a „etapa” deo unutar nje; kad razlika utiče na posao, razjasniti je pre izmene.

## Zajednička pravila

### Prihvaćen art projekta

Sav postojeći art u `assets` je istorijski prihvaćen: ne tražiti ponovnu istorijsku proveru ni odobrenje pri njegovom korišćenju, a nova istraživanja ne otvaraju ponovo to prihvatanje. Za novu grafiku važi [pravilo za umetnost](DOCS.md#pravilo-za-umetnost).

Partizani nose prepoznatljivu partizanku ili triglavku, ne okruglu kapu ili beretku. Odozgo se kapa čita kao izdužena maslinastozelena kapa po sredini glave, sa suženim krajevima, pregibom i kosom sa obe strane; zvezda se iz tog ugla ne vidi. To je izbor grafike projekta, ne tvrdnja da su svi partizani nosili istu kapu.

U svakom nivou u kom se bore partizani oko 20–25% boraca su žene (vlasnik), u 3D nivoima [3D partizanke](../core3d/actor/derived/ww2/PartisanWomen.js), a u 2D [zajednički art](../core/actor/soldiers/partisanWomenArt.js). Bez partizanki ostaju Ustanak, jer strelac koji zauzme mesto palog posluge dobija crtež muške posluge, i Šolta, jer partizanke nemaju crtež odozgo (vlasnik).

### Sastav igara

Novi akteri ulaze tek na izričit izbor vlasnika. Battle for Krupanj ne dobija nove aktere, a Uprising in Montenegro i Syrmian Front ostaju fino podešeni dvoboji. Nove frontalne likove vlasnik prvo bira u katalogu; frontalnu pešadiju dele Battle of the Neretva i Liberation of Belgrade, a godišnje doba ograničava izbor po nivou (šinjel je samo zimski).

**Redosled na naslovnoj.** War Games idu hronološki, po godini i mesecu događaja iz [ISTORIJA](ISTORIJA.md) (vlasnik); mesec se ne prikazuje. Igre bez jednog datuma dobijaju mesec kad počinju (vlasnik): Partisan Railway oktobar 1942, kad Vrhovni štab stiže u vagone na Oštrelju; Partisan Squadron oktobar 1944, kad eskadrila počinje, odmah posle Operation Ratweek; Syrmian Front oktobar 1944; Trieste Operation mart 1945, iz Like 20. marta.

### Istorijska vernost

Istorija je izvor ideja i ukus igre, ne presudno merilo izbora. Oružje koje su imali Nemci mogli su imati i partizani, kao plen; takav izbor se ne naziva anahronizmom ni slobodom igre, a mesto i vreme nivoa ne pomeraju se da bi neprijatelji ili oružje odgovarali zapisu. Realnija mogućnost ulazi u PLAN kao otvorena ideja. Izgled i boje i dalje prate istoriju.

**Nemačke uniforme** se biraju iz [slikovne mape](UNIFORME.md), a obrazloženja i ograničenja dokaza su u [istraživačkim beleškama](references/ww2-yu/nemacke-uniforme/istrazivanje.md). Opšti spisak jedinica ili projektni crtež ne potvrđuju određeni komplet u konkretnoj bici.

Pre izbora odrediti **period, područje i sukobljene strane** konkretnog nivoa. Za novog protivnika ili opremu zapisati **naziv i varijantu → ko je koristi → kada i gde → ulogu i naoružanje → izvor i stepen pouzdanosti → vezani asset i primenu u igri**. Ako podatak nije poznat, označiti ga kao neproveren; ne popunjavati pretpostavkom.

Kontekst nivoa izvodi se iz istraženog događaja: **istorijski događaj → mesto i datum → jedinice i protivnici → potvrđena oprema → priča i ciljevi → teren, građevine i pozadina bitke**. Naziv mesta, priču i art pozadine ne određivati pre te provere. Fotografije, karte i opisi predela služe za izgled terena i naselja u odgovarajućem periodu; scenske pojedinosti koje izvori ne potvrđuju jasno odvojiti kao umetničku rekonstrukciju.

Za nivo sa tenkovskom borbom prvo pronaći gde i kada su jugoslovenski partizani stvarno učestvovali u odgovarajućoj borbi, zatim proveriti jedinice, ulogu i modele oklopnih vozila na obe strane. Samo pominjanje tenka u operaciji ne dokazuje tenkovski okršaj; ako igra prikazuje duel tenkova, proveriti i takav susret. Prihvaćen art ili opšti katalog opreme nisu zamena za dokaz njenog prisustva u konkretnoj bici.

Nepotvrđene pojedinosti postojećih nivoa (artiljerija Ustanka, nemački avioni nad Visom, beogradska ilegala u Otpisanima, primarni izvori za Jablanicu, plovila i protivnik na Šolti) vlasnik smatra nebitnim za igru; ne istraživati ih bez novog razloga.

Odvojiti istorijsku upotrebu, vizuelnu interpretaciju i vlasnikovo prihvatanje arta. Prihvaćen postojeći asset ne traži ponovnu proveru, ali sam po sebi ne dokazuje da je svaka njegova upotreba primerena svakom periodu, području i strani. Novo pitanje o kontekstu ne otvara ponovo odobrenje izgleda postojećeg arta.

Dokaz upotrebe proveravati u pouzdanom izvoru za konkretan kontekst, prvenstveno primarnom kada je dostupan. Razlikovati datum događaja od datuma izvora, model od varijante i potvrđenu činjenicu od zaključka. Izvore, citate i poreklo slika držati povezane sa zapisom; neslaganja ostaju vidljiva. Ne predstavljati galeriju ili sliku makete kao dokaz ratne upotrebe.

Brzina, šteta, učestalost pojavljivanja i druga podešavanja igre vode se kao balans, odvojeno od istorijskih karakteristika. Novi zapis dodati po predmetu ili jedinici kada postoji dovoljno podataka; izvorne zbirke ispod ostaju dokazni materijal, bez prepisivanja svih podataka u više kataloga.

Tipovi tenkova, oklopnih vozila i aviona sa jugoslovenskog ratišta su u [tenkovima](TENKOVI.md), [oklopnim vozilima](TENKOVI.md#oklopna-vozila-na-jugoslovenskom-ratištu) i [avionima](AVIONI.md), a prioritetni izvor za izbor oružja je [Oružje NOB](ORUZJE-NOB.md). Utvrđene činjenice po događajima su u [ISTORIJA](ISTORIJA.md).

**Glavni izvori za bitke i kontekst nivoa:**

- [Drugi svjetski rat u Jugoslaviji — šablon](https://sh.wikipedia.org/wiki/%C5%A0ablon:Drugi_svjetski_rat_u_Jugoslaviji) — glavni ulazni indeks: od njega započeti traženje relevantne teme, pa nastaviti ka konkretnom događaju i njegovim izvorima.
- [Bandenkampf in Jugoslawien 1941–1945](references/ww2-yu/bandenkampf/README.md) — pregled svih 472 objava foto-bloga o nemačkim snagama u Jugoslaviji: datum, mesto, jedinice, vozila, naoružanje, uniforma i operacija; polazište za nemačke protivnike nivoa.
- [Lista osovinskih operacija u Jugoslaviji](https://sh.wikipedia.org/wiki/Lista_osovinskih_operacija_u_Jugoslaviji) — pregled operacija, trajanja, područja i sukobljenih snaga.
- [Napadi na garnizone Nezavisne Države Hrvatske](https://sh.wikipedia.org/wiki/Napadi_na_garnizone_Nezavisne_Dr%C5%BEave_Hrvatske) — izbor garnizonskih borbi i veza ka pojedinačnim događajima i njihovim izvorima.
- [Bitke Narodnooslobodilačke vojske Jugoslavije — kategorija](https://sh.wikipedia.org/wiki/Kategorija:Bitke_Narodnooslobodila%C4%8Dke_vojske_Jugoslavije) — dodatni indeks za izbor događaja; pregledati i sve potkategorije, a istorijske tvrdnje proveriti u literaturi pojedinačnih članaka.

Ovo su pregledni, sekundarni izvori i polazište za detaljnije istraživanje. Za izabrani nivo pratiti članak o konkretnom događaju i njegovu literaturu, ratne izveštaje, monografije jedinica, karte i fotografije kada su dostupni. Za ključne tvrdnje sačuvati tačnu referencu i stranicu/odeljak uz kontekst konkretnog nivoa; ne prepisivati cele spiskove ovde niti pretpostavljati da je oprema opšteg učesnika bila prisutna u svakoj njegovoj borbi. Neslaganja i nepotvrđene pojedinosti ostaju označeni do razrešenja.
- [Kategorija zaseda u NOB-u](https://sh.wikipedia.org/wiki/Kategorija:Zasede_u_Narodnooslobodila%C4%8Dkoj_borbi) — polazište za igre zaseda; njena četiri članka su obrađena u [ISTORIJA](ISTORIJA.md).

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
| Sremski front | Ravničarski prostor Srema i odbrambeni rovovi; istorijski kontekst fronta i literature naveden je [u istoriji](ISTORIJA.md#sremski-front-oktobar-1944--april-1945). Front traje od kraja oktobra 1944. do 12. aprila 1945 ([Ministarstvo odbrane](https://www.mod.gov.rs/lat/10820/proboj-sremskog-fronta-10820)), pa daje jesenji i prolećni ambijent. [TO Vojvodine](https://vojvodina.travel/atrakcije/spomen-obelezje-sremski-front-adasevci/) locira mesto proboja kod Adaševaca i Bosuta. | Raspored rovova je umetnička rekonstrukcija, ne prepis savremene muzejske postavke. [Ministarstvo odbrane](https://www.mod.gov.rs/lat/1214/ministar-odbrane-polozio-venac-na-spomen-kompleksu-sremski-front-1214) datira memorijal u osamdesete godine: memorijal i autoput izostaviti. |
| Beograd | Greben tvrđave na ušću Save u Dunav, iznad ravnice; [JP Beogradska tvrđava: istorija](https://www.beogradskatvrdjava.co.rs/историја-београдске-тврђаве/?lang=la). | Kalemegdan i ušće smestiti iza suve obale za borbu; bez Novog Beograda i savremenih mostova. Pobednik sme biti mali prepoznatljiv detalj: [postavljen je 1928](https://www.beogradskatvrdjava.co.rs/споменик-победник/), pa zabrana posleratnih spomenika ne obuhvata njega. |
| Batina | Dunav i lesni obronci Banskog brda. | Most je iz 1974 ([Proleksis](https://proleksis.lzmk.hr/11330/)), a spomenik i kompleks su posleratni ([TZ Baranje](https://tzbaranje.hr/wp-content/uploads/2019/10/Fantasticna-Baranja-HR.pdf)): izostaviti ih. |
| Grahovo | Grahovsko polje, krečnjački obod i kamena naselja uz brda ([geografska studija naselja Nikšića](https://maticacrnogorska.me/wp-content/uploads/2020/10/MATICA-br.-83-jesen-2020.pdf)). | Savremeni spomen-park nije ratni motiv. |
| Vilusi | Krška zaravan, uvale, suvozidi i kamena seoska domaćinstva ([ista studija](https://maticacrnogorska.me/wp-content/uploads/2020/10/MATICA-br.-83-jesen-2020.pdf)). | Razlikovati od širokog polja. |
| Okolina Nikšića | Široko polje sa planinskim obodom i raštrkanim kamenim selima; Grahovo i Vilusi pripadaju nikšićkom srezu 1941 ([Istorijski zapisi](https://istorijskizapisi.me/wp-content/uploads/2022/04/12-N-Perosevic-129-142.pdf)). | To ne potvrđuje artiljerijski dvoboj u svakom prikazanom ambijentu. |

### Godišnja doba ratnih ambijenata

Godišnje doba se određuje prema datumu izabrane bitke; vegetacija, sneg po visini i stanje tla umetnička su rekonstrukcija sezone, ne dokaz vremena konkretnog dana.

| Ambijent | Vremenski oslonac | Smer za art |
|---|---|---|
| Sutjeska | Bitka maj–jun 1943; reka i dolina između Zelengore i Maglića ([Hrvatska enciklopedija](https://enciklopedija.hr/clanak/sutjeska-rijeka), [Parkovi Dinarida](https://parksdinarides.org/nacionalni-park-sutjeska/)). | Kasno proleće: sveža zelena šuma i vlažne obale. Sutjeska je glavni motiv reke u kanjonu; naglašen visok vodostaj traži vlasnik, ne predstavlja potvrđeno hidrometrijsko merenje iz 1943. |
| Neretva | Prelaz kod Jablanice početkom marta 1943, u okviru zimsko-prolećnih borbi ([Muzej](https://www.muzej-jablanica.com/ba/bs/?catid=9%3Ainfo&id=167%3Asruseni-most&view=article), [SABH, str. o Neretvi](https://sabh.hr/wp-content/uploads/2021/05/Glas_broj_56.pdf)). | Kraj zime i rano proleće: gole listopadne grane, prigušena trava i vlažno tlo; eventualni ostaci snega na visokim ili senovitim padinama, bez izmišljenog snežnog pokrivača u celoj dolini. |
| Drvar | Napad 25. maja 1944 ([primarni dokument i napomena iz Zbornika](https://www.znaci.org/00001/4_12_4_70.htm)). | Kasno proleće: razvijeno zeleno lišće, jasna pećina i oštećeno selo. |
| Kozara | Ofanziva jun–jul 1942 ([NP Kozara](https://npkozara.com/bitka-na-kozari/)). | Početak leta: pune zelene šume; lokalna zgarišta nisu jesenje boje celog pejzaža. |
| Bihać | Oslobođenje 4. novembra 1942 ([dokumentarna zbirka](https://znaci.org/00003/501.pdf)). | Kasna jesen; dosadašnja varijanta ostaje upotrebljiva u tom okviru. |
| Užice | Slobodna teritorija krajem septembra i tokom jeseni 1941 ([Narodni muzej Užice](https://nmuzice.org.rs/ужичка-република-1941/)). | Jesen; ne pretpostavljati da je svaka slika baš sa Kadinjače ili iz određenog dana. |

Za Sremski front i Batinu važi ranije potvrđen jesenji/prolećni niz. Grahovo, Vilusi i okolina Nikšića prate postojeći okvir nivoa; gde konkretan sukob/dan nije utvrđen, ne izmišljati precizan datum da bi se opravdala paleta.

### Najava bojišta

Na početku svake runde Uprising in Montenegro i Syrmian Front kratko prikazuju mesto i proveren period na engleskom, u postojećem prostoru za poruke; Uprising in Montenegro je spaja sa najavom prvog poteza. Tekst je u [BattleBackground](../scenes/syrmian-front/BattleBackground.js), a provera perioda ispod prethodi svakoj izmeni. Najava prati vreme igre i miruje u pauzi. Izbor pejzaža ne tvrdi da se na tom mestu vodio prikazani dvoboj.


[Ministarstvo odbrane](https://www.mod.gov.rs/lat/10820/proboj-sremskog-fronta-10820) potvrđuje Sremski front od 21. oktobra 1944. i proboj 12. aprila 1945, pa najave navode oktobar 1944. odnosno april 1945. [SABA RH](https://sabh.hr/spomen-na-batinsku-bitku/) datira Batinsku operaciju u 11–29. novembar 1944; najava navodi mesec, bez tvrdnje da scena prikazuje određeni dan.

Za Grahovo, Viluse i okolinu Nikšića najave navode samo 1941. [Nenad Perošević, *Nikšićki srez u ustanku 13. jula i antifašističkoj borbi (jul–decembar 1941)*, str. 133–134 i 137–138](https://istorijskizapisi.me/wp-content/uploads/2022/04/12-N-Perosevic-129-142.pdf#page=5), potvrđuje julske borbe i jesenji nastavak borbi u srezu. Godina povezuje ambijent sa potvrđenim periodom; slika i artiljerijski dvoboj ne dokazuju rekonstrukciju određenog dana ili pojedinačne borbe.
## Uprising in Montenegro

**Okvir:** Trinaestojulski ustanak u Crnoj Gori 1941. Levo su ustanici, desno italijanska vojska; konkretna bitka nije izabrana ([činjenice](ISTORIJA.md#crna-gora-jul-1941)). Dvoboj oruđima nije istorijski potvrđen; partizanski minobacač je pretpostavka igre, a avioni nad bojištem su italijanski.

**Oruđa:** svaka strana ima italijanski minobacač 81 mm.

- **Hitac.** Nišan je strm, a mina leti visokim lukom, dovoljno brzo da let ne deluje usporeno. Nišanjenje nema tajmer: W/S menja ugao, držanje Space puni snagu, puštanje ispaljuje.
- **Tempo** se bira na početku: potezni (podrazumevan) ili real time, u kome oba oruđa pucaju istovremeno, svako čim mu padne prethodni hitac, a drugi igrač koristi strelice i Enter. U potezima igra samo aktivni igrač, a potez se menja tek posle leta, eksplozije i štete.
- **AI** koristi istu fiziku i koriguje početne promašaje.
- **Avioni.** Mina koja u letu naiđe na avion obara ga, bez kratera; oboreni avion pada, a olupina mu ostaje na polju do sledeće runde, i dotle on više ne preleće.

**Ljudi i poraz:** svaka strana ima poslužioca, strelca i zastavnika. Strelac kleči dovoljno daleko ispred minobacača da ga ni najniži hitac ne zakači; puca ka drugoj strani bez štete i uticaja na poteze. Minobacač izdrži jednu direktnu minu, a mina ubija svakog čoveka koga pogodi, i saborca. Kad poslužilac pogine, prvi preživeli, redom strelac pa zastavnik, odlazi do minobacača i postaje poslužilac; dok ne stigne, minobacač ne puca. Strana gubi rundu kad joj je minobacač uništen ili padnu svi ljudi. Nema trake zdravlja ni poruka o pogotku, jer se ishod vidi na terenu.

**Meč:** do dve dobijene runde, najviše tri. Strane naizmenično otvaraju runde; rezultat ostaje, a oruđa i nišanjenje kreću iz početka. U igri za dvojicu ishod imenuje pobednika; protiv računara poraz je gubitak meča. Dvojica igraju za jednom tastaturom; uređaj bez miša nudi samo igru protiv računara.

**Bojište:** mesta idu putem Save Kovačevića 1941: Grahovo, Vilusi, okolina Nikšića. Svaki meč počinje u Grahovu, a svaka runda uzima sledeće mesto; naslovni ekran prikazuje mesto predstojeće runde. Tlo slike je fizičko tlo jedinica i mina; na sredini polja je nizak širok humak nepravilnog oblika ([vrednosti](../scenes/uprising/Main.js)), koji mine raskopavaju. Ponovljeni udari produbljuju rupe, a borci i oruđa prate novo tlo, po uzoru na Worms. Vetar deluje bez dodatnog UI-ja; zastave gledaju ka sredini i ne pokazuju vetar. Bunker je samo u prvoj rundi; žarište svake slike ima živu vatru i dim, i posle ishoda.

**Likovi:** borci, njihove animacije, minobacači i zastave su prihvaćena osnova. Svaki borac čuva lice, kapu, odeću i proporcije svog originala: zastavnik Sava i posada imaju brkove, strelac nema brkove ni bradu ([referenca](../assets/images/scenes/uprising.webp)).

**Zvuk:** u igri protiv računara slušalac je levi minobacač i tokom računarevog poteza. U igri za dvojicu slušalac prelazi na sledećeg igrača tek pri stvarnoj smeni poteza, posle eksplozije i štete; zaglađuju se jačina i panorama, ne položaj. Nova runda postavlja početnog igrača pre prvog zvuka, pauza zamrzava prelaz, a kraj meča zadržava poslednjeg slušaoca. Za punjenje se čuje samo mehanizam, bez metalnog udara, a za požar snimak velikog požara zgrade ([poreklo](../assets/sounds/SOURCES.md)).

## Battle for Krupanj

**Okvir:** bitka za Krupanj 1941; Žikica Jovanović Španac je bombaš koji napada bunker ([činjenice](ISTORIJA.md#krupanj-julseptembar-1941)). Istorijski je predvodio bombaše protiv nemačkog garnizona u bolnici; bunker je umetnička zamena za tu zgradu, a mine su arkadna prepreka. Novi ambijent tek treba da prati istraživanje i [pouke uklapanja scene](ART.md#uklapanje-scene).

## Siege of Kraljevo

**Okvir:** opsada Kraljeva u oktobru 1941 ([činjenice](ISTORIJA.md#kraljevo-oktobar-1941)). Igrač vozi jedan od dva tenka koje su ustanici zaplenili od Nemaca i ruši nemačke barikade na ulazu u grad. Prvo verna scena, pa igra.

**Tok:** drum od Čačka, Ratarska škola sa rovom, žicom i mitraljezima, ulica sa barikadama i trg sa Spomenikom srpskim ratnicima. Hotchkiss H35 prate partizani i četnici; nemačka pešadija drži položaje od škole do trga, a odvojeni poljski topovi mogu da unište tenk ([položaji](../scenes/kraljevo/kraljevo.js), [scena](../scenes/kraljevo/Main.js)). Dva nemačka Renault R35 sa pokretnom kupolom izlaze na drum u 20. i 40. sekundi i bore se sa tenkom po zajedničkom [ponašanju tenka-neprijatelja](../core3d/actor/tank/EnemyTank.js); pogođen jedan se okreće čelom ka strelcu, a teško oštećen se vraća putem kojim je došao. Ukopani Nemci dobacuju dalje od saboraca, a tenkovski top dalje od svih, pa saborci izginu ako tenk samo projuri. Tenk uništava top pogotkom ili gaženjem; puške mu ne mogu ništa.

**Ishod:** pobeda je kad su tenk i bar jedan živ saborac na trgu, jer tenk sam ne može da drži grad, a gubitak tenka ili svih saboraca poraz; vreme se ne meri.

**Potisak** je napunjena snaga hica, prikazana trakom gore desno: držanje povećava domet, a puštanje opaljuje ako je top spreman. Bljesak kreće sa vrha cevi, granata ostavlja svetleći trag, a eksplozija i šteta nastaju pri dolasku ([logika](../core3d/physics/TankGun.js), [prikaz](../core3d/physics/TankGunModel.js)).

**Prizor:** rano jutro sa izmaglicom; nisko toplo sunce prati tenk i na računaru baca senke, a telefon ih ne crta ([jutro](../core3d/morning.js), deljeno sa Drvarom). Bela magla skriva daljinu i niko ne puca iz nje ([alat](../core3d/visibility.js)). Dolina ima niske terase uz drum i brda u daljini; lipe su po poljima i šumarcima, vrbe u grupama uz obale, hrastovi na terasama, a poneka lipa bliže frontu je pogođena ([dolina](../scenes/kraljevo/valley.js)).

## Breakout from Crveni Krst

**Okvir:** proboj iz nemačkog logora Crveni krst u Nišu, 12. februara 1942 ([činjenice](ISTORIJA.md#crveni-krst-12-februar-1942)). Igrač je logoraš koji se probija do partizana; neprijatelji su Nemci. Lavirint, puška, prva pomoć i borba sa stražom su arkadna sloboda, a partizani na Suvoj planini cilj igre.

**Raspored:** lavirint sa grananjem, slepim prolazima i traženjem izlaza.

- **Putanje** deluju kao smisleni prolazi između objekata i dvorišta, po uzoru na naselja u Witcher 1 (organizacija prostora, ne arhitektura ni stil); oblikuju ih žičane pregrade, neprohodni delovi zidane zgrade i poneki drveni zaklon.
- **Orijentacija.** Jedno otvoreno dvorište i pogled na kule služe orijentaciji.
- **Prepreke.** Žica blokira prolaz, a propušta pogled i metke; zgrada i puni zakloni zaklanjaju i zaustavljaju metke.
- **Reflektori** na kulama otkrivaju logoraša stražarima i na daljinu; metak kroz lampu gasi taj reflektor zauvek, a drugi i dalje kruži (vlasnik).
- **Izgled.** Unutrašnje pregrade nisu istorijski tlocrt, a arhitektura i paleta [modela logora](../assets/models/building/crveni-krst/README.md) zasnovane su na ovom logoru, ne na nizu generičkih baraka.

**Saborci** hrabro napadaju sve bliske pretnje cevima: prilaze do dometa udarca, a udaljena vatra ih ne prekida. Zaklon služi zaštiti od udaljene paljbe, ne izbegavanju bliske borbe.

**Stražari** pamte poslednje viđeno mesto, traže kroz stvarne prolaze, proveravaju okolinu i odustaju od neuspešne potrage; skrivenog protivnika ne prate po trenutnim koordinatama. Nose samo puške, pištolje i mitraljeze, bez bacača plamena i bombi, jer plamen izgleda kao eksplozija (vlasnik). Zakloni, grupna taktika i složeno planiranje nisu deo njihovog ponašanja.

**Ishod:** pobeda je dolazak do izlaza, čija je kapija otvorena ([provera](../scenes/crveni-krst/Main.js)); nije potrebno ubiti stražare.

**Prizor:** gusta sivoplava snežna magla skriva daljinu, nebo je iste boje, a nijedan stražar ne vidi kroz nju ([alat](../core3d/visibility.js)).

## Partisan Railway

Scena je [partizanska železnica](ISTORIJA.md#partizanska-železnica-19411944) oko Drvara i Oštrelja; godina 1942 na kartici je vreme kada je Vrhovni štab boravio u vagonima kod Oštrelja, od oktobra. Voz vozi borce na front kod Bihaća, u Bihaćku operaciju (novembar 1942), a posle nje igrač ulazi u oslobođeni grad u [Bihać Republic](#bihać-republic) (vlasnik).

**Uvod** je 3D animacija pred nivo:

- **Mesto i vreme.** Šumska pruga na kamenitoj zaravni među gustim jelama, kao u Mliništu. Animacija je danju, kao na fotografijama, iako su vozovi uglavnom vozili noću.
- **Stanica** ima podignut kameni peron iste visine kao pod platformi, brvnaru i burad, a iza sporednog koloseka kamenitu kosinu sa jelama; na sporednom koloseku stoje vagoni Vrhovnog štaba.
- **Voz** čine uskotračna lokomotiva, dva drvena zatvorena vagona i dve niske platforme sa borcima ([modeli](../core3d/actor/derived/Train.js)).
- **Masa.** Svaki partizan ima svoju odeću i položaj: jedni stoje, drugi sede na sanducima ili na podu, neki leže, a gestovi (vikanje, aplauz, pesnica) dolaze retko i svakom u svoje vreme.
- **Ukrcavanje.** Borci jedan po jedan izlaze iz mase na peronu i prelaze na platforme; kad se svi ukrcaju, voz napušta šumsku stanicu Oštrelj i odlazi na front.
- **Pozdrav.** Kad voz krene, svi koji ostaju na stanici ustaju i salutiraju mu, svako u svoj trenutak i svojim tempom, neko kraće. Ko drži pušku, prvo je spusti na zemlju kraj sebe, jer pokreta za stavljanje puške na leđa nema. Posle pozdrava svi ostaju da stoje dok voz odlazi i viču za njim (vlasnik).
- **Kamera** su oči borca koji kasni: stoji ispred lokomotive, desno od nje, kao na fotografiji prve partizanske lokomotive, pa se istom stranom penje na peron, koji počinje uz lokomotivu, do drugova koji počinju ukrcavanje na platforme odmah iza nje. Tu staje i okreće se za vozom koji odlazi, a masa maše; posle nekoliko desetina metara slika prelazi na njega za topom na zadnjoj platformi, okrenutim napred levo.
- **Uvod i zadatak.** Prozor sa zadatkom dolazi na kraju uvoda, preko tog pogleda iz voza, a posle njega borba počinje odmah, bez poruke (vlasnik); ko je uvod jednom odgledao do kraja može ga posle preskočiti dugmetom, i posle zatvaranja stranice, jer se to pamti u pregledaču (vlasnik).

Raspored, vožnja i kamera su u [sceni](../scenes/ostrelj/Main.js) ([fotografije](references/ww2-yu/partizanska-zeljeznica/README.md#slike-za-prizore)).

**Igra:** kad se borci ukrcaju, počinje nivo: voz vozi sam, a igrač ga brani iz prvog lica.

- **Top.** Igrač je za zaplenjenim četvorocevnim protivavionskim topom [Flakvierling 38](../assets/models/weapon/cannon/flakvierling-38) na prednjem kraju zadnje platforme, da ne puca preko svojih boraca koji su iza njega (vlasnik), kao u protivavionskom gnezdu. Cevi i štit su pred kamerom; top se okreće levo, desno i nazad i podiže do neba. Platforme sa borcima su odmah iza lokomotive, a drveni vagoni na kraju voza (vlasnik); napred top zaklanjaju prva platforma i lokomotiva, a nazad drveni vagoni, kroz koje ne puca. Igrač nišani prstenom nišana na topu, bez drugog nišana preko njega.
- **Toplota.** Rafal je jak i raznosi i zaklon od dasaka, ali greje cevi: dug rafal ih usija i top stane dok se ne ohlade, pa se puca kratko.
- **Posada.** Uz top je punilac, koji menja okvire; kad padne, igrač sam menja okvire, sporije.
- **Saborci.** Na platformama je nekoliko boraca, među njima partizanke; u borbi se svi osim punioca zaista bore, kao drugovi iza zida u Drvaru, ali od početka borbe sve vreme čuče iza niske stranice vagona i odatle pucaju ili daju kratak rafal na neprijatelja kog vide; ko sedi na sanduku, ostaje na njemu sa puškom u rukama (vlasnik). Svaki može da padne. Gore stoji broj živih saboraca, a kad grupa otvori vatru, saborac viče odakle („Levo!“, „Desno!“, „Iza nas!“).
- **Znaci.** Svaki neprijatelj koji puca na voz ima crveni znak iznad sebe, vidljiv kroz izmaglicu i zaklon; kad je van pogleda, strelica na ivici ekrana pokazuje put do njega.

**Pruga u četiri deonice**, ukupno nekoliko minuta; neprijatelji su Nemci i četnici, i sve zasede su blizu pruge (vlasnik). Zasede dolaze u grupama koje zajedno otvore vatru kad voz naiđe, sa kratkim predahom između ([raspored](../scenes/ostrelj/defence.js)), a prva posle desetak sekundi vožnje, ne odmah kod stanice (vlasnik); grupe menjaju stranu pruge, pa se igrač stalno okreće, a neprijatelja u minuti ima sve više do useka. Svaka nova pretnja se najavi pre nego što pogodi (Left 4 Dead, Time Crisis II):
1. *Jelova šuma posle Oštrelja:* pruga ide nasipom i plitkim usecima; pojedinačni neprijatelji izviruju iza jela, panjeva i složenih trupaca, blizu pruge. Uvod: laka zaseda, da igrač nauči top. Na kraju šume neprijatelj je oborio mladu jelu preko pruge (vlasnik): voz staje pred njom uz dug zvižduk, dva najisturenija borca spuste puške na platformu, siđu i dotrče do nje, gurnu je uzduž s pruge, otrče nazad i popnu se (vlasnik), a igrač ih brani od zasede kraj nje; voz kreće uz dva kratka zvižduka tek kad su opet na mestima, a palog gurača zameni sledeći.
2. *Kamenita zaravan:* krš sa stenama, suhozidima i niskom borovinom; voz sporo ide uz uspon. Nemci pucaju iza stena i zidova, kroz koje top ne probija, pa ih treba gađati kad izvire; mitraljesko gnezdo na uzvišici gađa platformu dok ga igrač ne ućutka.
3. *Usek i drveni most preko potoka:* neprijatelji su na ivicama useka, iznad voza, i bacaju bombe na platforme; bombaša treba oboriti pre nego što baci. Pre mosta miner postavlja eksploziv kraj pruge, vidljiv ukoso napred: ako ga igrač ne obori na vreme, voz se zaustavi i zaseda puca sa svih strana dok ne pokrene ponovo.
4. *Zaselak i stanica za vodu:* voz staje da uzme vodu; četnici napadaju iz kuća, iza plotova, plastova sena i štala, sa obe strane, poslednjim i najjačim talasom. Kad zaseda padne, voz kreće i nivo je dobijen.

**Zakloni:** panjevi, složeni trupci, stene, suhozid, džakovi, plotovi, plastovi sena, štale i kuće ([zakloni](../core3d/actor/buildings/LineCover.js)). Neprijatelj puca izvirući iza zaklona i vraća se; rafal koji udari kraj njega drži ga dole nekoliko sekundi. Rafal topa prolazi kroz plot, seno, trupce i daske štale, ali ne kroz kamen, džakove i kamenu podlogu štale; deo metaka je svetleći, promašaj diže prašinu, varnice ili iverje, a neprijateljska paljba se čuje do kraja dometa.

**Pretnje i ishod:**

- **Šteta.** Puškari slabo nagrizaju zdravlje igrača i boraca, mitraljesko gnezdo jako, a bomba pala na platformu ranjava sve oko nje.
- **Najjače zasede** su na usponu, pred mostom i na stanici, gde voz usporava ili staje.
- **Zvuk.** U uvodu vetar kroz jele, ptice, koraci borca koji kasni po šljunku, a na polasku pištaljka (jedan dug i dva kratka), bez klicanja dok ne postoji snimak na srpskohrvatskom (vlasnik); para dahće i točkovi kloparaju na sastavima šina sve brže kako voz ubrzava, a u borbi se čuju tiše, sa topa na kraju voza ([zvuci voza](../scenes/ostrelj/TrainSounds.js)).
- **Potok.** Posle dubokog useka pruga prelazi potok preko drvenog mosta na kozlovima, sa vodom u jarku ispod.
- **Avion.** Kad voz krene sa stanice za vodu, nemački Bf 109 E-3 dolazi niz prugu i mitraljira platforme, prolaz za prolazom, dok ga igrač ne obori ili voz ne stigne na front (vlasnik); oboren se dimi, pada i gori ([napad](../scenes/ostrelj/AirAttack.js)). Pogađa ga samo top, ne borci. Puca iz dva mitraljeza MG 17 i dva topa MG FF, pravom brzinom i sa pravom municijom ([naoružanje](AVIONI.md)); od metaka koji pogode voz, jedan od pedeset pogodi borca na otvorenoj platformi, pa padne otprilike jedan borac po prolazu (procena).
- **Ishod.** Igrač gubi kad padne on ili svi borci, a pobeđuje kad voz stigne na front kod Bihaća, usred Bihaćke operacije (novembar 1942), nezavisno od igre Bihać (vlasnik). Pobeda kaže koliko je boraca stiglo i koliko je neprijatelja palo, bez bodova.
- **Prizor.** Nivo je leti, danju, sa izmaglicom kao u uvodu; u nivou likovi istog modela nose sva njegova lica pre nego što se neko ponovi, a iste pokrete likovi ne počinju zajedno.

## Franjo Kluz

**Okvir:** Franjo Kluz je 23. maja 1942. preleteo iz vazduhoplovstva NDH partizanima kod Prijedora ([činjenice](ISTORIJA.md#kozara-majjul-1942)); igra nije simulacija. Protivnici su nemačka pešadija, kamioni, tenk, oklopni voz, laka PVO i Bf 109; oklopni voz kod Kozare nije potvrđen, ali ostaje.

**Igra:** horizontalna pucačina u Potezu 25, koji leti samo napred i napada mitraljezom i bombama.

- **Sletanje** završava misiju; promašena pista gubi misiju, a sletanje je namerno lako.
- **Municija** je ograničena za ceo let, bez goriva.
- **Šteta.** Oklop izdrži više metaka, a bomba uništava svaki cilj; oboren lovac pada goreći i na tlu uništava sve u krugu bombe.
- **Lovci** prolaze iznad ili ispod aviona; sudar sa živim neprijateljem ruši oba, a olupina samo teško ošteti Potez. Osmatrač sam gađa lovce iza aviona, a igrač puca iz prednjeg mitraljeza.
- **Redosled.** Misije idu redom bez ekrana izbora, sledeća ne troši žeton, a nova igra počinje prvom ([Potez](../core/gameplay/bodies/aircraft/Potez.js), [scena](../scenes/franjo-kluz/Main.js), [misije](../scenes/franjo-kluz/missions.js)).

**Misije:**
1. **Prelazak:** Potez u oznakama NDH (šahovnica umesto zvezde i trobojke) probija se do partizanskog aerodroma. Protivnici vide svoj avion i do pola puta ne pucaju prvi; ako ih napadne, uzvraćaju svi koji to vide, a kad je oko njih mirno, opet ćute. Na pola puta diže se uzbuna i svi otvaraju vatru. Posle sletanja partizani mu menjaju oznake.
2. **Napad na kolone:** partizanski Potez poleće sa tog aerodroma, napada kolone pod vatrom sa zemlje i sleće na kraju puta.
3. **Vazdušni napad:** omaž napadu na aerodrom u Lušci Palanci 6. jula 1942. Potez stoji na pisti uz sirenu i mora da poleti pre nego što ga Ju 87 bombarduju; neoboren napadač se vraća, a sletanje je pobeda tek kad su svi oboreni. Ruševina pored piste nema sudar.

**Art:** obe oznake dele isti model u piksel stilu posade; posada i pokretni delovi su odvojeni, a glave posade porede se sa drugim vojnicima u veličini igre.

## Bihać Republic

**Okvir:** obilazak Bihaća krajem 1942, posle oslobođenja, u vreme Prvog zasedanja AVNOJ-a ([činjenice](ISTORIJA.md#bihać-novembar-1942)). Parole i plakati odgovaraju slobodnoj teritoriji u kasnu jesen 1942. Crvena armija stiže tek 1944, pa je o njoj samo parola iščekivanja „CRVENA ARMIJA DOLAZI!”, latinicom i ćirilicom.

## Battle for Jablanica

**Okvir:** napadi NOVJ na uporišta italijanske divizije „Murge” u februaru 1943; etapa je Jablanica, 20–22. februar ([činjenice](ISTORIJA.md#jablanica-prozor-drežnica-i-rama-februar-1943)). Partizani koriste prihvaćen model zaplenjenog topa.

**Igra:** partizanska posada teškim topom razara italijansko utvrđenje dok branioci uzvraćaju vatru. Saborci sa oba boka pucaju ka utvrđenju, van linije vatre topa. Svaki hitac pogađa sa verovatnoćom koja zavisi od zaklona mete: Italijani iza celih zidova i sa mitraljezima imaju prednost, saborci retko pogode mitraljesca na otvoru, a branioce obaraju tek kad top probije zid ispred njih. Posadu čine nišandžija i punilac; pogoci prvo obore nišandžiju, a punilac puni i puca dok i on ne padne. Pali mitraljezac može biti zamenjen preživelim vojnikom.

**Predaja:** kad manje od polovine branilaca ostane živo, obe strane prekidaju vatru dok se italijanska zastava spušta i bela podiže, a preživeli nude predaju. Prihvatanje je pobeda; odbijanje nastavlja borbu sa belom zastavom dok ne pogine poslednji branilac. To je pravilo igre; istorijski je predaju izazvao pogodak skladišta municije.

**Prizor:** top i stara austrijska kasarna su na istoj obali Neretve. Utvrđenje počinje čitavo, na uzvišenoj terasi, sa sivim blokovima, puškarnicama i zaobljenim delom prema ratnoj fotografiji, a pogoci ga pretvaraju u hrpu blokova; branioci pucaju samo kroz otvore. Zimska klisura, magla, slab sneg i garež daju osećaj duge borbe; uniforme, M33 šlemovi, lica i oznake razlikuju Italijane.

## Battle of the Neretva

**Igra:** nepokretna pucačina sa nišanjenjem mišem i odbranom ranjenika, bez ograničenja municije i punjenja. Dve etape istim redom kao u bici: prvo Nemci, pa četnici, kad partizani 6. marta 1943. pređu porušeni most kod Jablanice ([izvori](references/ww2-yu/neretva/README.md)). Pozadine prate položaj i vreme etape.

**Napad iz vazduha:** dok Nemci drže rovove, povremeno dolazi Ju 87 ([AirAttack](../scenes/neretva/AirAttack.js)), obrušava se na branioce ispred rovova i bombom im smanjuje snagu; igrač ga može oboriti klikom. Konkretan napad nije rekonstruisan.

**Likovi:** protivnici su odrasli, prekaljeni vojnici ozbiljnih, pretećih lica, bez karikature. Četnici imaju guste brade i brkove, čitljive i u daljini, koji polaze sa obraza i brade, a ne liče na maramu; to je izbor prikaza igre.

## Attack on Rajlovac Airfield

**Okvir:** noćni prepad Prve krajiške proleterske brigade na aerodrom Rajlovac kod Sarajeva, 10/11. avgusta 1943 ([činjenice](ISTORIJA.md#rajlovac-1011-avgust-1943)). Igra sažima događaj u misiju jednog igrača: počinje na livadi zapadno od aerodroma i prilazi straži preko ravnice; prvi pucanj ili prasak Molotova pokreće uzbunu, reflektore, paljenje stogova sena i juriš stražara. Posada je teren osvetljavala reflektorima i zapaljenim stogovima ([izvor](ISTORIJA.md#rajlovac-1011-avgust-1943)); stogovi zato stoje uz prilaz. Stražari primećuju igrača do 12 m pre uzbune, a posle nje do 100 m u svetlu gorućeg stoga i do 40 m u mraku; pucaju najviše sa 80 m. Igrač može čučnuti i koristiti barikade od džakova kao zaklon od pogleda i paljbe. Noć ostaje čitljiva, a avioni gore tek nakon pogotka zapaljivom flašom. Teren sledi [kartu Geografskog instituta JNA](ISTORIJA.md#rajlovac-1011-avgust-1943), skraćen na meru igre: igrač kreće sa zapada, posle prelaska Bosne, a izlaz je na jugozapadu, prema putu Kiseljak–Sarajevo; Bosna i Miljacka teku zapadno i jugozapadno, pruga i put istočno, a iza njih se dižu brda Rajlovca i visovi na severu. Avioni stoje u neravnim redovima u zapadnom delu polja, iza luka utvrđenih položaja od džakova; pojačanje dolazi duž pruge sa jugoistoka. Tačni položaji nisu potvrđeni, pa je prizor približna interpretacija. Reflektori, broj i raspored stražara i tipovi aviona nisu tvrdnja o tačnom izgledu aerodroma.

**Avioni:** nivo prati broj iz nemačkog izveštaja: 12 Do 17, tri „Ju” i dve kurirske mašine uništene. Pošto izvor ne navodi podtipove, nivo koristi Ju 87 i Fi 156 Storch kao približak; sedam nemačkih aviona koje je eskadrila odbranila nisu mete.

**Saborci:** tri partizana prate igrača i čuče kad i on; stražari ih ne primećuju do uzbune. Posle nje svaki puca na stražara kog vidi u dometu, a inače trči do najbližeg aviona koji niko drugi nije uzeo i pali ga flašom; njihovi avioni se računaju u 17 meta. Uzbunjeni stražari gone najbližeg živog partizana; pogibija saboraca nije poraz.

**Molotovi:** zaliha je konačna, ali ostavlja rezerve za promašaje; držanje dugmeta ponavlja bacanje tek kad igrač i prethodna flaša budu spremni. Uništen avion daje zvuk eksplozije; promašaj ne nanosi štetu.

**Ishod:** po uništenju svih 17 meta igrač stiže do označenog izlaza, bez vremenskog ograničenja, jer su čete sa strane zaustavile oklopni voz, a brigada se izvukla pre tenkova iz Sarajeva; izlazak je pobeda, a pogibija poraz. Igrač koji se dugo zadrži, četiri minuta posle uzbune, dočeka šest uzbunjenih vojnika iz pravca Sarajeva, sa istočne ivice; to je igračka posledica zadržavanja, ne istorijski tok. Broj zapaljivih flaša i izlazna tačka su igračke pretpostavke, ne istorijske pojedinosti; stražare nije potrebno ubiti ([scena](../scenes/rajlovac/Main.js)).

## Assault on Šolta (Čamac)

**Okvir:** desant na Šoltu u maju 1944 ([sastav iz izvora](ISTORIJA.md#šolta-911-maj-1944)). Etape: noćno isplovljavanje sa Visa, desant na Šoltu, povratak na Vis pod napadom S-čamaca. Partizani su vidljivi u čamcu u sve tri etape, iskrcavaju se na Šolti i svi se vraćaju na Vis.

**Igra:** plovidba sa pogledom odozgo i horizontalnim praćenjem. Početni položaj čamca u kadru je njegova krajnja desna pozicija: potisak ga ne pomera udesno, bez potiska polako ode ulevo, a novi potisak ga vraća do početnog položaja; kamera ne prikazuje prostor pre početka trase ([Scroll Back](https://www.gamedeveloper.com/design/scroll-back-the-theory-and-practice-of-cameras-in-side-scrollers)). Kraj trase pokreće završnu animaciju kao sletanje na Visu: borba prestaje, čamac se poravnava i miruje dok se partizani iskrcavaju. Pristanište je zamišljeno.

**Protivnici:** nemački mitraljeski položaj na obali, koji počinje rafal čim uđe u kadar, i S-čamac tipa S 30 sa dva topa na povratnom pravcu, bez torpeda. Uništena posada ostaje oborena, sa plamenom iznad nje; neprijateljski čamac postepeno tone i dok pluta sprečava prolaz. Minobacač 81 mm je potvrđen kandidat, ne nalog.

**Art:** postojeći `camac.png` je prihvaćena osnova, bez tvrdnje o istorijskom modelu. [S-čamac](../assets/images/game-ready/brodovi/schnellboot-s30.webp) i [mitraljesko gnezdo](../assets/images/game-ready/polozaji/mitraljesko-gnezdo-odozgo.webp) su prikazi tipa odozgo, sa cevima koje igra crta i okreće, bez oznaka konkretnog broda ili modela. Bočne desantne slike ne koriste se za gornji pogled.

**Kandidati za druge etape:** pomorski događaji iz [kategorije bitaka NOVJ](https://sh.wikipedia.org/wiki/Kategorija:Bitke_Narodnooslobodila%C4%8Dke_vojske_Jugoslavije); ovo su ulazi u istraživanje, ne odabrane etape ni potvrda naoružanja našeg čamca.

| Događaj i izvor | Period | Šta istražiti za igru |
|---|---|---|
| [Desant na Korčulu](https://sh.wikipedia.org/wiki/Desant_na_Kor%C4%8Dulu) | 22–24. april 1944. | Transport iz pravca Visa i obezbeđenje konvoja; članak upućuje na monografiju Prve dalmatinske brigade, str. 282–285, za sastav transporta. |
| [Desant na Šoltu](https://sh.wikipedia.org/wiki/Desant_na_%C5%A0oltu) | maj 1944. | Dolazak sa Visa, iskrcavanje i povratak; razlikovati savezničke desantne čamce od plovila Mornarice NOVJ. Članak povezuje i nemačke operativne dokumente za 10–11. maj. |
| [Desant na Brač](https://sh.wikipedia.org/wiki/Desant_na_Bra%C4%8D_(juni_1944.)) | jun 1944. | Zajednička desantna akcija i podrška sa mora; zaseban događaj od septembarskog oslobođenja ostrva. Detalji članka nisu potvrđeni primarnim izvorom. |
| [Bitka za Brač](https://sh.wikipedia.org/wiki/Bitka_za_Bra%C4%8D_(1944.)) | 12–17. septembar 1944. | Sumartin, Supetar i sprečavanje evakuacije; članak vodi ka monografijama brigada i ratnom dnevniku Komande Jugoistok. |
| [Borbe za Hvar](https://sh.wikipedia.org/wiki/Borbe_za_Hvar_(1944.)) | septembar 1944. | Razlikovati partizansko zauzimanje ostrva i nemački pokušaj ponovnog zauzimanja; tek zatim birati zadatak plovila. |

Rečne teme u istoj grani uključuju Batinu, Virovitički mostobran i forsiranje Neretve. Sam naziv „forsiranje” ne potvrđuje borbu motornih čamaca: [članak o Neretvi](https://sh.wikipedia.org/wiki/Forsiranje_Neretve) opisuje i prelazak preko porušenog i naknadno podignutog mosta. Virovitički mostobran ostaje ulaz za dalje istraživanje, bez potvrđene misije ili plovila.

**Batina, novembar 1944:** kandidat za misiju prebacivanja boraca i snabdevanja mostobrana. Prvi talasi su prelazili ribarskim i drugim lokalnim čamcima ([činjenice](ISTORIJA.md#sremski-front-oktobar-1944--april-1945)); to ne dokazuje brzi motorni čamac sa pramčanim mitraljezom niti duel patrolnih čamaca, pa takav prikaz traži posebnu proveru plovila, posade i naoružanja.

## Partisan Squadron (Vis)

**Okvir:** Vis 1944, kada su na ostrvu Vrhovni štab i aerodrom sa britanskim i partizanskim avionima ([činjenice](ISTORIJA.md#vis-1944)). Vertikalna pucačina o letu do Visa, u tri etape: posle prve dve sletanje na aerodrom, posle treće na Vis.

**Granice:** Spitfire sa crvenom zvezdom odgovara jugoslovenskoj eskadrili tek od leta 1944. Protivnik je Luftwaffe nad Jadranom, bez potvrde pojedinačnih tipova; nivo ne tvrdi datum koji izvori ne potvrđuju. Jak-1b i Breguet 19 su dodatni izbor igrača: vizuelne interpretacije prema maketama i fotografijama, ne tvrdnja da su leteli sa Visa 1944. Italijanski Re.2005 nije izabran, jer se igra 1944.

**Dva igrača:** igraju zajedno protiv računara, na jednoj tastaturi, pa ih telefon nema. Rezultat je zajednički. Oboren avion ispada do sledećeg aerodroma, odakle poleće popravljen sa ostalima; igra je izgubljena kad padnu oba, a dobijena kad avioni u vazduhu slete na Vis. Protivnici tada imaju više zdravlja ([množilac](../scenes/vis/settings.js)).

## Raid on Drvar

Odbrana iz prvog lica u crkvenom dvorištu u Drvaru, 25. maja 1944 ([činjenice](ISTORIJA.md#drvar-25-maj-1944)). Igrač sa saborcima izdržava talase desanta, od kojih je poslednji najjači; pobeda nastupa kad Ličani priđu dvorištu sa zapada ([talasi](../scenes/drvar/assault.js)). HUD prikazuje talas i vreme do pojačanja. [Likovne smernice](ART.md#završna-dorada-3d-scene) · [reference](references/ww2-yu/drvar/README.md).

## Operation Ratweek

**Okvir:** savezničko vazduhoplovstvo i partizani zajedno napadaju nemačke saobraćajnice u septembru 1944 ([činjenice](ISTORIJA.md#dolina-morave-septembar-1944)). Igrač bira samo bombarder: B-24, B-17 ili B-25, koji su leteli nad Jugoslavijom 1944; Lancaster nije, jer nad Jugoslavijom nije leteo (vlasnik). Nemački lovac Bf 109 je izbor igre.

**Cilj:** samo dva ishoda, pad aviona ili 500 poena; do tada se leti bez kraja, a uništen objekat pokaže svoje poene iznad sebe. Poeni: voz u bekstvu 60, fabrika 50, most 40, voz 30, lovac 25, Flakvierling 20, oklopni automobil 20, kula 15, kamion 10, vojnik 5, kuća civila −20. Igra mora biti igriva i na mobilnom (vlasnik).

**Teren:** let prati prugu dolinom nalik Južnoj Moravi, unapred osmišljen niz od 5 km koji se ponavlja: ravnica sa stanicom, klisura sa rekom i mostovima (mostovi samo tu), selo uz fabriku, voz koji beži ka tunelu, ravnica sa selom; seme igre menja samo detalje. Reka, pruga i drum idu neprekidno (vlasnik). Jedan drum ide dolinom: u ravnici na strani pruge dalje od reke, a kroz klisuru uz samu prugu, sa kamenim mostom gde ga reka preseče. Oko brda nad tunelom prelazi prugu i ide sa rečne strane. Kuće, fabrike, kule i strelci stoje pored druma, nikad na njemu. Objekti dolaze u paketima; selo obično stoji odvojeno od vojnih ciljeva, a ponekad namerno uz njih (vlasnik). Na svakom kilometru ravnice nemačka kolona se povlači na sever drumom, ispred igrača koji leti na sever i sustiže je, dovoljno duga da se iz vazduha primeti (vlasnik): Sd.Kfz. 222 na čelu, koji topom od 2 cm puca na avion, jedan do tri tenka Panzer III, koji ne pucaju na avion, i pet do osam kamiona Opel Blitz; najlakši modeli, jer se vide samo iz vazduha (vlasnik).

**Težina** (vlasnik): svaka dva kilometra dodaju po jednog vojnika, najviše 6 po kilometru; lovac prvi put posle 40 s, pa svaki sledeći 2 s ranije po kilometru, najranije 12 s. Kule, vojnici i Flakvierling nanose upola štete svog metka i pucaju za preletelim avionom upola kraće; Flakvierling stoji samo kod stanice, dvostruko veći u krugu džakova, da se vidi. Bombarder se dimi tek na 60% energije.

**Kamera:** jedna, bez izbora: iza aviona i malo ispod njega, pa mu se vidi donja strana; narandžast krug na tlu pokazuje gde bi raketa udarila.

## Liberation of Belgrade (Otpisani)

**Okvir:** „Povratak otpisanih”: ilegalci u Beogradu 1944, u borbama za oslobođenje grada ([činjenice](ISTORIJA.md#beograd-oktobar-1944)). Serija je igrani film, a uloga ilegalaca umetnički okvir, ne istorijska tvrdnja. Muzika iz serije je neprostorni sloj.

**Igra:** pucačina po uzoru na mehaniku Operation Wolf.

- **Ulice.** Prizor sam klizi kroz četiri ulice, redom borbi: Bulevar kralja Aleksandra, Terazije sa Palatom Albanijom, Kalemegdan i Savski most.
- **Etapa** traje dok igrač ne obori zadati broj Nemaca, koji izlaze na vrata, iza zaklona, u prozorima ili prelaze ulicu ([ulice](../scenes/belgrade/streets.js)).
- **Vozila.** Po etapi ulicu prelazi jedno nemačko vozilo: Panzer III na Bulevaru i mostu, Sd.Kfz. 222 na Terazijama, Sd.Kfz. 251 na Kalemegdanu; puca dok je na vidiku, ali jedan prolaz ne može sam da ubije igrača. Metak u komandira koji viri iz kupole Panzera obara njega, a tenk vozi dalje.

**Molotovljevi kokteli** (desni klik ili dugme na dodir) obaraju pešake oko mesta gde se flaša razbije, i iza zaklona, i pale vozilo u koje padnu: ono stane, prestane da puca i za nekoliko sekundi izgori u olupinu ([vrednosti](../core/actor/vehicles/CrossingVehicle.js)). Sanduci na ulici dopunjuju municiju i koktele.

**Crvena armija:** jednom po ulici, kad nema nemačkog vozila, T-34-85 prođe u suprotnom smeru i obori nekoliko Nemaca; oni se računaju u kraj etape, ali ne u igračev rezultat.

## Syrmian Front (Tenkići)

**Okvir:** tenkovski duel na Sremskom frontu i kod Batine, 1944–1945 ([činjenice](ISTORIJA.md#sremski-front-oktobar-1944--april-1945)). Meč ide do dve pobede, najviše tri runde. Bojišta se smenjuju redom i kroz naredne mečeve: Sremski front, jesen 1944 → Batina, novembar 1944 → proboj Sremskog fronta, april 1945. Igrač zadržava isti partizanski tenk, a protivnik jača: M15/42, pa StuG III, pa Tigar I, koji u proboju nije istorijski potvrđen ([oklop po bojištima](#protivnički-oklop-po-bojištima)).

### Protivnički oklop po bojištima

| Bojište | Dokaz i izbor za igru |
|---|---|
| Srem, jesen 1944. | M15/42 u nemačkoj službi. Fotografija MRPNR NS 3772/3022 prikazuje dva uništena M15 kod Belegiša 8. oktobra. Monografija beleži dolazak 202. bataljona u Srem tokom oktobra. [Dimitrijević i Savić, *Oklopne jedinice na jugoslovenskom ratištu 1941–1945*](https://www.scribd.com/document/424490401/266555562-651-pdf-pdf) |
| Batina, novembar 1944. | Dokumentovan je divizion jurišnih topova 7. SS divizije 17. novembra. U igri ga predstavlja StuG III sa čvrstom nadgradnjom. Tačna verzija pojedinačnog vozila u Batini ostaje nepoznata. [Zapis o divizionu kod Batine](https://znaci.org/00001/200_17.pdf) |
| Srem, proleće 1945. | Dokumentovana nemačka tehnika tog fronta je M15/42; u igri proboj ipak vodi Tigar I, koji ovde nije potvrđen. Poznati su snimci kod Rume i Šarengrada iz januara i februara (VM 13840 i 2970). Fotografija olupine kod Tovarnika potvrđuje nemački tenk na mestu proboja, bez tipa u potpisu. [Monografija](https://www.scribd.com/document/424490401/266555562-651-pdf-pdf) · [Ratna fotografija iz Tovarnika](https://znaci.org/fotogalerija/fotogalerija11.html) |

**Ranije razmatrani protivnički oklop:** Drvar, Užice i Bihać nisu deo Tenkića; njihovi nalazi su u [istoriji](ISTORIJA.md).

**Batina** ima [slojevitu pozadinu sa pokretnim oblacima](../assets/images/background/batina-1944/layout.json), bez ljudi, civila i platnene zastave; obrisane alternative ne vraćati.

**Granice:** partizanski tenk nalik zarobljenom Pantheru nije vezan za ovaj front; naoružanje 2. tenkovske brigade (pretpostavlja se T-34-85) treba potvrditi pre novog crteža, najverovatnije u studiji „Sremski front 1944–1945” (Pajović, Uzelac, Džlebdžić, 1979).

**Igrači:** dvojica igraju za jednom tastaturom; uređaj bez miša nudi samo igru protiv računara.

## Trieste Operation (Za Trst)

**Okvir:** partizanski tenk napreduje prema Trstu u završnim operacijama 1945 ([polazište](ISTORIJA.md#lika-rijeka-istra-i-trst-martmaj-1945)). Četiri etape redom trase: Lika, Senj i primorje, Rijeka, Trst.

**Igrači:** jedan igrač bira tenk ili avion, a drugo vozilo vodi računar; dvojica dele tastaturu ([levi i desni igrač](../core/io/keys.js)), prvi u izabranom vozilu, drugi u drugom. Za dvojicu su napadi iz vazduha češći.

- **Avion** je partizanski Spitfire Mk Vc, samo pratnja: obara nemačke avione i gađa vozila ispred kolone topovima od 20 mm, koji probijaju oklop i ne ostaju bez municije, i bombama; nema zadnjeg strelca. Avion koji dotakne put se ruši, jer na putu nema aerodroma.
- **Ishod.** Igra je dobijena kad tenk sa pešadijom uđe u Trst, a izgubljena kad tenk padne; kad sam igrač leti, i kad padne njegov avion, a u igri za dvojicu tenk nastavlja bez aviona.

**Talasi:** svaka etapa je teža od prethodne, kao nivoi u Visu ([talasi](../scenes/trieste/waves.js)). U Lici dolaze pojedinačni lovci, laka vozila i bunkeri pored puta; u Senju par lovaca pa Ju 87, oklopna kola i protivtenkovski top; u Rijeci tri Ju 87 sa lovcima pratnje, polugusenice i tenkovi; pred Trstom tri He 111 sa lovcima i Elefant. Novi talas aviona kreće kad prethodni nestane ili mu istekne vreme, posle kratkog predaha.

**Pešadija:** borci Četvrte armije prate tenk i pucaju dok je neprijatelj na zemlji u kadru; neprijatelj ih gađa i mogu da poginu. Dok je tenk živ, za svakog palog stiže pojačanje odpozadi, jedno po jedno ([pratnja](../scenes/trieste/Escort.js)). Jedna iz pratnje je partizanka sa Stenom, koja puca brzinom automata, jače od pušaka.

**Sudari:** tenk gazi lakša vozila, a sudar sa drugim tenkom nanosi veliku obostranu štetu i zaustavlja preživele, po [zajedničkim pravilima mašina](STATISTIKE.md#mašine).

**Pozadina:** stari slojeviti pejzaž sa naslovne, sa kućama, crkvom, drvećem, oblacima i putem ([pejzaž](../scenes/trieste/Route.js)).

## Avatar

Kocke su rasute nasumično po širini i visini; pravilna mreža sa povezanom putanjom nije prihvaćena. Kocke se ne preklapaju, novčići stoje samo na kockama do kojih avatar može da doskoči, a pokretna platforma gura avatara koji joj je na putu.

## The Germans Advance

Promo prikazuje prirodno napredovanje manjih grupa različitih pešadinaca uz tenkove, sa smislenim kadriranjem i crtežom koji izdržava krupan plan; mnoštvo jednakih kopija nije zamena za raznovrsnost. Likovi zadržavaju stil, paletu i proporcije originalnih sličica, a [dorada](ART.md#stil) je tačno dvostruka rezolucija.

# Partisan Railway

Scena je [partizanska železnica](#partizanska-železnica-19411944) oko Drvara i Oštrelja; godina 1942 na kartici je vreme kada je Vrhovni štab boravio u vagonima kod Oštrelja, od oktobra. Voz vozi borce na front kod Bihaća, u Bihaćku operaciju (novembar 1942), a posle nje igrač ulazi u oslobođeni grad u [Bihać Republic](../bihac/README.md#bihać-republic) (vlasnik).

**Uvod** je 3D animacija pred nivo:

- **Mesto i vreme.** Šumska pruga na kamenitoj zaravni među gustim jelama, kao u Mliništu. Animacija je danju, kao na fotografijama, iako su vozovi uglavnom vozili noću.
- **Stanica** ima podignut kameni peron iste visine kao pod platformi, brvnaru i burad, a iza sporednog koloseka kamenitu kosinu sa jelama; na sporednom koloseku stoje vagoni Vrhovnog štaba. Prednji kraj perona počinje uz zadnji deo lokomotive, tako da joj se vide točkovi; sva mesta za ukrcavanje, ljudi i burad ostaju na peronu.
- **Voz** čine uskotračna lokomotiva, dva drvena zatvorena vagona i dve niske platforme sa borcima ([modeli](../../core3d/actor/derived/Train.js)).
- **Masa.** Svaki partizan ima svoju odeću i položaj: jedni stoje, drugi sede na sanducima ili na podu, neki leže, a gestovi (vikanje, aplauz, pesnica) dolaze retko i svakom u svoje vreme.
- **Ukrcavanje.** Borci jedan po jedan izlaze iz mase na peronu i prelaze na platforme; kad se svi ukrcaju, voz napušta šumsku stanicu Oštrelj i odlazi na front.
- **Pozdrav.** Kad voz krene, svi koji ostaju na stanici ustaju i salutiraju mu, svako u svoj trenutak i svojim tempom, neko kraće. Ko drži pušku, prvo je spusti na zemlju kraj sebe, jer pokreta za stavljanje puške na leđa nema. Posle pozdrava svi ostaju da stoje dok voz odlazi i viču za njim (vlasnik).
- **Kamera** su oči borca koji kasni: stoji ispred lokomotive, desno od nje, kao na fotografiji prve partizanske lokomotive, pa ide uz nju i penje se na prednji kraj perona, do drugova koji počinju ukrcavanje na platforme odmah iza nje. Tu staje i okreće se za vozom koji odlazi, a masa maše; posle nekoliko desetina metara slika prelazi na njega za topom na zadnjoj platformi, okrenutim napred levo.
- **Uvod i zadatak.** Prozor sa zadatkom dolazi na kraju uvoda, preko tog pogleda iz voza, a posle njega borba počinje odmah, bez poruke (vlasnik); ko je uvod jednom odgledao do kraja može ga posle preskočiti dugmetom, i posle zatvaranja stranice, jer se to pamti u pregledaču (vlasnik).

Raspored je u [postavkama](settings.js), teren i stanica u [world.js](world.js), kamera uvoda u [StationFilm.js](StationFilm.js), a vožnja u [sceni](Main.js) ([fotografije](../../docs/references/ww2-yu/partizanska-zeljeznica/README.md#slike-za-prizore)).

**Igra:** kad se borci ukrcaju, počinje nivo: voz vozi sam, a igrač ga brani iz prvog lica.

- **Top.** Igrač je za zaplenjenim četvorocevnim protivavionskim topom [Flakvierling 38](../../assets/models/weapon/cannon/flakvierling-38) na prednjem kraju zadnje platforme, da ne puca preko svojih boraca koji su iza njega (vlasnik), kao u protivavionskom gnezdu. Cevi i štit su pred kamerom; top se okreće levo, desno i nazad i podiže do neba. Platforme sa borcima su odmah iza lokomotive, a drveni vagoni na kraju voza (vlasnik); napred top zaklanjaju prva platforma i lokomotiva, a nazad drveni vagoni, kroz koje ne puca. Igrač nišani prstenom nišana na topu, bez drugog nišana preko njega.
- **Toplota.** Rafal je jak i raznosi i zaklon od dasaka, ali greje cevi: dug rafal ih usija i top stane dok se ne ohlade, pa se puca kratko.
- **Posada.** Uz top je punilac, koji menja okvire; kad padne, igrač sam menja okvire, sporije.
- **Saborci.** Na platformama je nekoliko boraca, među njima partizanke; u borbi se svi osim punioca zaista bore, kao drugovi iza zida u Drvaru, ali od početka borbe sve vreme čuče iza niske stranice vagona i odatle pucaju ili daju kratak rafal na neprijatelja kog vide; ko sedi na sanduku, ostaje na njemu sa puškom u rukama (vlasnik). Svaki može da padne. Gore stoji broj živih saboraca, a kad grupa otvori vatru, saborac viče odakle („Levo!“, „Desno!“, „Iza nas!“).
- **Znaci.** Svaki neprijatelj koji puca na voz ima crveni znak iznad sebe, vidljiv kroz izmaglicu i zaklon; kad je van pogleda, strelica na ivici ekrana pokazuje put do njega.

**Pruga u četiri deonice**, ukupno nekoliko minuta; neprijatelji su Nemci i četnici, i sve zasede su blizu pruge (vlasnik). Zasede dolaze u grupama koje zajedno otvore vatru kad voz naiđe, svaka pre nego što prethodna ostane iza voza, pa pucnjava ne prestaje ([raspored](defence.js)), a prva posle desetak sekundi vožnje, ne odmah kod stanice (vlasnik); grupe menjaju stranu pruge, pa se igrač stalno okreće. Neprijatelj iza zaklona niskog kao trupci ili panj nišani i puca čučeći i ne ustaje, a saborci na vozu između hitaca drže pušku na nišanu u čučnju (vlasnik). Svaka nova pretnja se najavi pre nego što pogodi (Left 4 Dead, Time Crisis II):
1. *Jelova šuma posle Oštrelja:* pruga ide nasipom i plitkim usecima; pojedinačni neprijatelji izviruju iza jela, panjeva i složenih trupaca, blizu pruge. Uvod: laka zaseda, da igrač nauči top. Na kraju šume neprijatelj je oborio mladu jelu preko pruge (vlasnik): voz staje pred njom uz dug zvižduk, dva najisturenija borca spuste puške na platformu, siđu i dotrče do nje, gurnu je uzduž s pruge, otrče nazad i popnu se (vlasnik), a igrač ih brani od Nemaca koji dok voz stoji napadaju talas za talasom sa obe strane pruge, najjači napad u šumi (vlasnik); voz kreće uz dva kratka zvižduka tek kad su opet na mestima, a palog gurača zameni sledeći.
2. *Kamenita zaravan:* krš sa stenama, suhozidima i niskom borovinom; voz sporo ide uz uspon. Nemci pucaju iza stena i zidova, kroz koje top ne probija, pa ih treba gađati kad izvire; mitraljesko gnezdo na uzvišici gađa platformu dok ga igrač ne ućutka.
3. *Usek i drveni most preko potoka:* neprijatelji su na ivicama useka, iznad voza, i bacaju bombe na platforme; bombaša treba oboriti pre nego što baci. Pre mosta miner postavlja eksploziv kraj pruge, vidljiv ukoso napred: ako ga igrač ne obori na vreme, voz se zaustavi i zaseda puca sa svih strana dok ne pokrene ponovo.
4. *Zaselak i stanica za vodu:* voz staje da uzme vodu; četnici napadaju iz kuća, iza plotova, plastova sena i štala, sa obe strane, poslednjim i najjačim talasom. Kad zaseda padne, voz kreće i nivo je dobijen.

**Zakloni:** panjevi, složeni trupci, stene, suhozid, džakovi, plotovi, plastovi sena, štale i kuće ([zakloni](../../core3d/actor/buildings/LineCover.js)). Neprijatelj puca izvirući iza zaklona i vraća se; rafal koji udari kraj njega drži ga dole nekoliko sekundi. Rafal topa prolazi kroz plot, seno, trupce i daske štale, ali ne kroz kamen, džakove i kamenu podlogu štale; deo metaka je svetleći, promašaj diže prašinu, varnice ili iverje, a neprijateljska paljba se čuje do kraja dometa.

**Pretnje i ishod:**

- **Oružje.** Cela igra nosi jedan mitraljez, MG 34, jednu pušku, Kar98k, uz automat MP40, i jednu bombu, nemačku bombu s drškom; izgledi sa MG 42 dobijaju njih (vlasnik).
- **Šteta.** Puškari slabo nagrizaju zdravlje igrača i boraca, mitraljesko gnezdo jako, a bomba pala na platformu ranjava sve oko nje.
- **Najjače zasede** su na usponu, pred mostom i na stanici, gde voz usporava ili staje.
- **Zvuk.** U uvodu vetar kroz jele, ptice, koraci borca koji kasni po šljunku, a na polasku pištaljka (jedan dug i dva kratka), bez klicanja dok ne postoji snimak na srpskohrvatskom (vlasnik); para dahće i točkovi kloparaju na sastavima šina sve brže kako voz ubrzava, a u borbi se čuju tiše, sa topa na kraju voza ([zvuci voza](../../core3d/actor/derived/TrainSounds.js)).
- **Potok.** Posle dubokog useka pruga prelazi potok preko drvenog mosta na kozlovima, sa vodom u jarku ispod.
- **Avion.** Kad voz krene sa stanice za vodu, nemački Bf 109 E-3 dolazi niz prugu i mitraljira platforme, prolaz za prolazom, dok ga igrač ne obori ili voz ne stigne na front (vlasnik); oboren se dimi, pada i gori ([napad](AirAttack.js)). Pogađa ga samo top, ne borci. Puca iz dva mitraljeza MG 17 i dva topa MG FF, pravom brzinom i sa pravom municijom ([naoružanje](../../pages/avioni.html#avioni)); od metaka koji pogode voz, mali deo pogodi borca na otvorenoj platformi, pa padne otprilike jedan borac po prolazu (procena).
- **Ishod.** Igrač gubi kad padne on ili svi borci, a pobeđuje kad voz stigne na front kod Bihaća, usred Bihaćke operacije (novembar 1942), nezavisno od igre Bihać (vlasnik). Pobeda kaže koliko je boraca stiglo i koliko je neprijatelja palo, bez bodova.
- **Prizor.** Nivo je leti, danju, sa izmaglicom kao u uvodu; u nivou likovi istog modela nose sva njegova lica pre nego što se neko ponovi, a iste pokrete likovi ne počinju zajedno.
- Oštrelj zadržava postojeće modele i raspored jela; šumsko tlo pretapa travu i zemlju, a strmi useci otkrivaju kamen. Slike tla i kamenog perona imaju glatko filtriranje pod kosim uglom; promena materijala ne menja reljef ni zaklone. [Materijali tla](groundMaterial.js).

<a id="partizanska-železnica-19411944"></a>

## Istorija: Partizanska železnica, 1941–1944

[Partizanska železnica](https://sh.wikipedia.org/wiki/Partizanska_%C5%BEeljeznica) (ŽNOV) su uskotračne šumske pruge Bosanske krajine oko Drvara, Oštrelja, Srnetice, Potoka i Klekovače.

- **Periodi rada:** jul–septembar 1941, od maja 1942. do nemačke ofanzive početkom 1943, od jeseni 1943. do januara 1944. na pravcima Jajce–Bugojno i Jajce–Šipovo, i septembar–novembar 1944.
- **Pruge kroz Oštrelj.** Mreža šumskih pruga Steinbeis polazi iz Srnetice na tri strane: preko Oštrelja, Drvara i Tiškovca do Knina, preko Mliništa do Jajca i preko Sanskog Mosta do Prijedora; Oštrelj je stanica na kninskom kraku, sa šumskim odvojcima, a ne čvor ([pruge u BiH](https://en.wikipedia.org/wiki/Narrow-gauge_railways_in_Bosnia_and_Herzegovina)).
- **Vrhovni štab na Oštrelju.** Vrhovni štab sa Titom stiže na Oštrelj 8. oktobra 1942. iz pravca Mliništa i smešta se u kompoziciju od tri poštanska vagona: Tito sa rukovodstvom, prateća četa i ekonomat; Titov vagon je Dn 5202 ([Titov voz na Oštrelju](https://bs.wikipedia.org/wiki/Titov_voz_na_O%C5%A1trelju), [opština Bosanski Petrovac](https://www.bosanskipetrovac.gov.ba/index.php/94-spomenici/137-titov-voz)). Tito ponovo prolazi kroz Oštrelj 24. januara 1943, u nemačkoj ofanzivi.
- **Front u okolini, jesen 1942.** Tito 18. oktobra prihvata predlog Operativnog štaba za Bosansku krajinu da se napadne Bihać, koji je oslobođen 2–4. novembra ([Bihaćka operacija](https://en.wikipedia.org/wiki/Biha%C4%87_operation)); borbe na Kozari traju do oktobra 1942.
- **Promet.** Godine 1942. Vrhovni štab boravi u vagonima kod Oštrelja, a pruga od jula do oktobra preveze oko 600 vagona žita. Prevozila je borce, ratni materijal i ranjenike.
- **Lokomotive.** Poznate su Krauss-Maffei iz 1904, Titov voz kod Oštrelja, i „Mala partizanka” (Krauss, Linc) u Jajcu.

Izvori i lokalna kopija članka su u [bazi teme](../../docs/references/ww2-yu/partizanska-zeljeznica/README.md).

## Merenja

- Pre Starta (`npm run load-size`, 20. 12. 2026): 7,5 MB na disku, 4,3 MB preko mreže sa gzip-om, iznad budžeta od 5 MB, jer uvodni film prikazuje već učitan svet. Pre smanjenja broja tela saboraca bilo je 9,1–11,8 MB.
- Kadar na telefonu (mobile-check ili probe sa `--touch`, bez senki): 86.000–98.000 trouglova u borbi; jele 41.000, voz sa borcima 39.000.
- Na računaru, sa senkama, scena je crtala oko 270.000 trouglova u 560 poziva: senka sunca (mapa 2048) oko 135.000, od toga voz 65.000, a borci na vozu oko 46.000, od toga oružje 10.000. Voz zato više ne baca senku, nego leži na mekoj tamnoj mrlji od dva trougla ([world.js](world.js), `shadowPatch`), što je ušteda od 65.000 trouglova u senci (vlasnik).

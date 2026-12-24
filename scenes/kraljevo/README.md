# Siege of Kraljevo

**Okvir:** opsada Kraljeva u oktobru 1941 ([činjenice](#kraljevo-oktobar-1941)). Igrač vozi jedan od dva tenka koje su ustanici zaplenili od Nemaca i ruši nemačke barikade na ulazu u grad. Prvo verna scena, pa igra.

**Tok:** drum od Čačka, Ratarska škola sa rovom, žicom i mitraljezima, ulica sa barikadama i trg sa Spomenikom srpskim ratnicima. Na početku igrač bira Hotchkiss H35 ili [Renault R35](../../assets/models/tank/renault-r35/README.md), svaki najviše svojom pravom brzinom (28 i 20 km/h), po uzoru na Ratweek; Hotchkiss nosi četničke, a R35 partizanske oznake, po istoriji ispod. Slike izbora pravi [choice-picture.py](../../scripts/choice-picture.py) (Hotchkiss okrenut za 0°, R35 za 90°, oba sa 1,45 dijagonale modela). Tenk prate partizani i četnici, a pored njega ide drugi, neizabrani tenk, koji vodi igra po istom [ponašanju tenka](../../core3d/actor/tank/EnemyTank.js): gađa najbliži nemački top ili tenk u vidu, inače najbližeg Nemca, i staje pred žicom ([položaji](kraljevo.js)). Nemački topovi i tenkovi gađaju bliži od dva ustanička tenka; nemačka pešadija drži položaje od škole do trga, a odvojeni poljski topovi mogu da unište tenk ([položaji](kraljevo.js), [scena](Main.js)). Dva nemačka Renault R35 sa pokretnom kupolom izlaze na drum jedan za drugim ([položaji](kraljevo.js)) i bore se sa tenkom po zajedničkom [ponašanju tenka-neprijatelja](../../core3d/actor/tank/EnemyTank.js); pogođen jedan se okreće čelom ka strelcu, a teško oštećen se vraća putem kojim je došao. Ukopani Nemci dobacuju dalje od saboraca, a tenkovski top dalje od svih, pa saborci izginu ako tenk samo projuri. Tenk uništava top pogotkom ili gaženjem; puške mu ne mogu ništa. Svaki top poslužuje jedan nemački nišandžija, lowpoly strelac branilaca, koji pada sa uništenim topom ([posada](gunCrew.js), vlasnik).

**Ishod:** pobeda je kad su tenk i bar jedan živ saborac na trgu, jer tenk sam ne može da drži grad, a gubitak tenka ili svih saboraca poraz; vreme se ne meri.

**Džakovi s peskom:** pri blagom udaru tenk ih gura kao pokretno telo. Jači udar ili više uzastopnih potisaka ruše zaklon. Jačina i smer stvarnog sudara određuju kako se džakovi razlete i slegnu uz spljošteni ostatak. Oboreni zaklon više ne zaustavlja vozila i metke. [Postavljanje zaklona i gaženje](kraljevo.js)

**Raspored:** drveće, zakloni, olupine, tragovi granata i bure između linija stoje na stalnim mestima iz [layout.js](layout.js), izvučenim jednom nasumično po pravilima iz [kraljevo.js](kraljevo.js), pa je svaka partija i svako merenje bota na istom terenu. Olupine su samo Opel Blitz, oboreno drveće samo hrast i nagoreli hrast, a otpaci samo bure, da nivo učita manje modela; svi tragovi granata su jedan mesh.

**Težina:** [bot](../../scripts/bot/kraljevo.js) dobija 7 od 19 partija (najbliži cilj 2/9, prvo topovi i tenkovi 5/10), u rasponu iz [IGRE](../../docs/IGRE.md#sastav-igara), otkad se vojnici okreću ka meti pre pucanja (pre toga 4 od 20). Tenk najviše uništavaju topovi i tenkovi, po trećinu oklopa pogotkom.

**Nišan:** tenk se vozi na WASD, a strelice levo i desno okreću kupolu brzinom ručnog pogona; granata leti kuda je okrenuta cev, a kamera gleda u istom pravcu ([Tank](../../core3d/physics/Tank.js)).

**Potisak** je napunjena snaga hica, prikazana trakom gore desno: držanje povećava domet, a puštanje opaljuje ako je top spreman. Granata pada pod težom, pa slab potisak pogađa nisko i blizu, a pun preleće; bljesak kreće sa vrha cevi, granata ostavlja svetleći trag, a eksplozija i šteta nastaju gde ona stvarno udari. Nemački topovi i tenkovi ispaljuju istu granatu, koju tenk vidi i može da izbegne; topovi se prvo okrenu ka tenku. Eksplozija pored tenka ne prolazi kroz oklop ([logika](../../core3d/physics/TankGun.js), [prikaz](../../core3d/physics/TankGunModel.js)).

**Prizor:** rano jutro sa izmaglicom; nisko toplo sunce prati tenk i na računaru baca senke, a telefon ih ne crta ([jutro](../../core3d/morning.js), deljeno sa Drvarom). Bela magla skriva daljinu i niko ne puca iz nje ([alat](../../core3d/visibility.js)). Dolina ima niske terase uz drum i brda u daljini; lipe su po poljima i šumarcima, vrbe u grupama uz obale, hrastovi na terasama, a poneka lipa bliže frontu je pogođena ([dolina](valley.js)).

<a id="užice-jesen-1941"></a>

## Istorija: Užice, jesen 1941

- **Oklop:** muzejski Hotchkiss zaplenjen je od Nemaca kod Gornjeg Milanovca, a u Užice je stigao u ustaničkim rukama; Nemci su takve tenkove koristili protiv ustanika u zapadnoj Srbiji ([svedočenje kustosa Narodnog muzeja Užice](https://zoomue.rs/tenk-ponovo-cuva-grad-video/)).

<a id="kraljevo-oktobar-1941"></a>

## Istorija: Kraljevo, oktobar 1941

**Potvrđeno u izvorima:**
- **Položaj grada:** Kraljevo leži na ušću Ibra u Zapadnu Moravu, između Kotlenika na severu i Stolova na jugu ([Kraljevo](https://en.wikipedia.org/wiki/Kraljevo)). Centar je na levoj obali Ibra ([Novosti](https://www.novosti.rs/srbija/vesti/1042139/laksi-pristup-reci-uredjenje-leve-obale-ibra-centru-kraljeva-foto)).
- **Pravci napada:** glavni napadi išli su „duž komunikacije Čačak - Kraljevo i Raška - Kraljevo“, a završni, u noći 31. oktobra, „istim pravcem kao i prethodni“. Ustanički tenkovi su sa bombaškim grupama „prodrli duboko u grad“ ([sh.wikipedia](https://sh.wikipedia.org/wiki/Opsada_Kraljeva)), odnosno „do centra grada“, pa su se vratili, jer pešadija nije išla za njima ([znaci.org](https://znaci.org/odrednica.php?slug=opsada-kraljeva-1941)).
- **Mesta u borbama:**
  - Poljoprivredna škola na severozapadnim nemačkim položajima ustanici su zauzeli 15. oktobra, a stigli su i do zgrade suda i crkve u centru ([Siege of Kraljevo](https://en.wikipedia.org/wiki/Siege_of_Kraljevo)).
  - Ustanička artiljerija bila je na Ružića brdu i u Sirči i gađala je zapadni i centralni deo grada.
  - Pominju se i nemački aerodrom, železnička stanica, Fabrika vagona (u njenom krugu su vršena streljanja), ispad Nemaca „dolinom Ibra“ i most između stanice i Vrbe ([znaci.org](https://znaci.org/odrednica.php?slug=opsada-kraljeva-1941)).

- **Opsada i odmazda:** opsada traje od 9. do 31. oktobra 1941, uz zajedničke snage partizana i četnika protiv oko 3.000 Nemaca sa tenkovima, artiljerijom i avijacijom; Nemci od 15. do 20. oktobra u odmazdi streljaju oko 2.000 stanovnika ([Siege of Kraljevo](https://en.wikipedia.org/wiki/Siege_of_Kraljevo)). U Ratarskoj školi poginuo je Bojović ([Opsada Kraljeva](https://sr.wikipedia.org/sr-el/Opsada_Kraljeva)).
- **Nemački tenkovi:** Nemci su 21. oktobra ujutru napali ustanike na Ružića brdu sa dva bataljona, pojačana „dva tenka”, bez navedenog tipa ([Opsada Kraljeva, sr.wikipedia](https://sr.wikipedia.org/sr-el/Opsada_Kraljeva)). Nemci su u zapadnoj Srbiji koristili francuske Hotchkiss tenkove ([Užice](#užice-jesen-1941)), a ustanici su kod Gornjeg Milanovca od njih zaplenili Hotchkiss i Renault (vidi **Tenkovi** ispod). U igri je zato svaki nemački tenk Renault R35 u nemačkoj boji: broj dva je iz izvora, tip je procena, a vremena izlaska i putevi su izbor za igru ([igra](#siege-of-kraljevo)).
- **Tenkovi:** u završnom napadu 31. oktobra dejstvuje vod od dva zaplenjena tenka bivše jugoslovenske vojske, što se slavi kao Dan oklopnih jedinica ([Novosti](https://www.novosti.rs/c/drustvo/vesti/931236/cestitka-stefanovica-dan-roda-oklopnih-jedinica-secanje-prvo-dejstvovanje-tenkova-borbama-oslobodjenje-kraljeva)); po [Kuriru](https://www.kurir.rs/vesti/srbija/3987871/srbi-ga-zaplenili-od-nemaca-a-sada-decenijama-cuva-uzice-ovaj-hockis-je-jedan-od-1200-koliko-ih-je-ukupno-proizvedeno-u-svetu) jedan Hotchkiss i jedan Renault, čiji tačan model izvori ne razrešavaju. Srpski izvori o oklopu i [Tank Encyclopedia](https://tanks-encyclopedia.com/ww2-yugoslavia-renault-r35-yugoslav-service/) taj Renault nazivaju R35, a jedan R35 su partizani zaplenili 9. septembra kod Vraćevšnice ([Srpski oklop](http://www.srpskioklop.paluba.info/wwII/drugisvetski.htm)); Zato igra koristi R35. Po [Tank Encyclopedia](https://tanks-encyclopedia.com/ww2-yugoslavia-renault-r35-yugoslav-service/) u napadu su Hotchkissi bili u četničkoj, a R35 u partizanskoj službi; po [Srpskom oklopu](http://www.srpskioklop.paluba.info/wwII/drugisvetski.htm) tenkove zaglavljene kod potoka Despotovice zaplenili su četnički odredi, a R35 kod Vraćevšnice partizani. Zato u igri Hotchkiss nosi četničke, a R35 partizanske oznake.

**Nije utvrđeno:** tačan položaj škole, aerodroma, Fabrike vagona, stanice i mostova prema centru i rekama, put tenkova kroz grad, bunkeri, rovovi, žica, gnezda i izgled grada 1941. Za to slede izveštaji 717. divizije na znaci.org (`dokument.php?br=295`, `dokument.php?br=32483`).

## Merenja

- Pre Starta (`npm run load-size`): 15,2 MB na disku, 9,7 MB preko mreže sa gzip-om.
- Od toga je oko 4,5 MB FBX likova.
- Kadar na telefonu (mobile-check ili probe sa `--touch`, bez senki): 129.000 trouglova, uz maglu na 100 m umesto 150 (vlasnik), a pre toga 250.000; pri magli od 150 m najveći delovi su nemački vojnici 45.000, njihove puške 14.000, olupine kamiona 16.000, džakovi 13.000, mitraljesci 10.000 i vrbe 9.000.

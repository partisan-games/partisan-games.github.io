# Vožnja za Split

Kurir u otetim nemačkim oklopnim kolima, septembra 1943, vozi preko dalmatinskog krša do štaba u Splitu i nosi vest da sa Mostara nadire SS divizija Prinz Eugen.

## Pravila

- Kola voze zemljanim putem ([road.js](road.js)), koji se vidi samo po blagim tragovima točkova, kao seoski ili šumski put (vlasnik), od starta, pored svakog orijentira (6 m od gromade, 4 m od drveta, s desne strane), do štaba. Put je dug oko 2 km (vlasnik); kreće nizbrdo (vlasnik), a teren je duž puta usečen do uzbrdice od 5° ([terrain.js](terrain.js)), jer slabija kola sa sopstvenom snagom savladaju samo 9–13° (Panhard 178 najmanje), a krš bez useka ima uzbrdice do 14°; skakaonice stoje na putu.
- Teren postoji samo u pojasu oko puta (vlasnik): kvadrati od 128 m do 150 m od puta, a izmaglica od 150 m skriva gde prestaju; visine krša se računaju u igri iz šuma, isto pri svakoj vožnji, a put se useca u njih. Put ide dolinom: od 20 m do 130 m od puta krš se diže u brda visoka 30 do 80 m (vlasnik). Iza izmaglice stoji venac planina kao obris oko kamere, bez fizike, da se nasluti Mosor iznad Splita. Sunce ide uz kola.
- Igrač prolazi šesnaest orijentira redom (kamena gromada ili usamljeno drvo, ne trkačke zastavice; vlasnik), gromade su nepomične prepreke svog oblika, a oko njih leži kamenje od 50–250 kg koje vozilo razbacuje, preko četiri skakaonice, i stiže do kamene kuće štaba; [put](route.js) i vreme od 8 minuta su prva procena, nisu izmereni u vožnji.
- Na početku igrač bira oteta oklopna kola iz [bazena](../../data/ww2Vehicles.json): Sd.Kfz. 222, Sd.Kfz. 231, Sd.Kfz. 233 ili Panhard 178 (Kübelwagen je izbačen; vlasnik). Masa i snaga su iz [modelStatistics](../../data/modelStatistics.json), a vučna sila raste sa konjskim snagama kao kod Kübelwagena prve verzije (1900 N za 25 KS). Fizika kotrlja četiri nevidljiva točka, na prvoj i poslednjoj osovini, a točkovi modela se okreću i skreću prema vožnji ([ArmoredCar.js](ArmoredCar.js)). 222 je fotografisan u Splitu septembra 1943, a 233 je tada bio u Splitu kod grenadirskog puka 92.
- Slike izbora pravi [choice-picture.py](../../scripts/choice-picture.py) (222, 231 i Panhard okrenuti za 0°, 233 za 90°, svi bliže nego bombarderi Ratweeka, sa 1,45 umesto 1,9 dijagonale modela, da se vozila vide krupno).
- Izgled prati vlasnikovu fotografiju pašnjaka na Velebitu ([Wikimedia](https://commons.wikimedia.org/wiki/File:Velebit_Ljuotic_Mataci.JPG)) ([nature.js](nature.js)): tlo je beli krečnjački šljunak, svetliji na brdima; pašnjaci u suhozidima od 1,2 m su zelene livade; uz njih i uz zidove kraj puta stoje grupe od dva do tri hrasta (vlasnik; okrugle low poly krošnje odbačene); nebo je vedro, a svetloplava izmaglica počinje tek na 95 m. Ranije odbačeno: slamastožuta trava sa crvenicom (močvarno) i ponovljena slika krša („tigrova šara”).
- Nemci čekaju u šest zaseda duž puta ([enemies.js](enemies.js)), po tri do četiri čoveka iza kratkih suhozida 12–18 m od puta, katalogov lowpoly strelac sa bombama sa drškom; pred tri zasede put preprečuje barikada od balvana (5 × 250 kg) koju kola guraju. Prinz Eugen je bila SS brdska divizija, a bazen nema njihovu uniformu, pa nose uniformu brdskih jedinica Wehrmachta. Kad kola priđu na 25 m, Nemac ustane i baci bombu tamo gde će kola biti; bomba koja padne do 3 m od kola odnosi 160 od 600 zdravlja oklopa. Puške ne pucaju, jer metak ne probija oklop (vlasnik). Kola nemaju top: Nemci napadaju, a kola samo jure i gaze one na putu brzinom od 5 km/h naviše, jer nema ni municije ni vremena za borbu (vlasnik). Raspored, broj ljudi i snaga su prva procena, nisu isprobani u vožnji.
- Između zaseda je sedam mesta ranije borbe ([warTraces.js](warTraces.js)): uz put spaljen Opel Blitz ili razbijen poljski top, opaljeno tlo i rasuta bureta i sanduk municije; sve je slobodno telo, kola u to udaraju i guraju ga (vlasnik). Oko 7.800 trouglova po mestu.
- Nemci dolaze od Mostara niz put u tri kolone ([convoy.js](convoy.js)): Kübelwagen i Opel Blitz (onaj lakši, iz olupina) voze svojom stranom puta ka startu kad im kola priđu na 130 m, i ne pucaju, nego ih treba zaobići (vlasnik). Sudar sa vozilom u vožnji odnosi oklop po brzini kojom se kola i vozilo sretnu (kamion 6, terenac 2,5 po m/s), a posle sudara vozilo je samo teško telo na putu.
- Poraz: istekne vreme, vozilo se prevrne, padne sa ivice terena ili ga Nemci unište.
- Tekstovi u [texts.js](../texts.js) su privremeni.

## Istorija

- Posle kapitulacije Italije partizani su držali Split zajedno sa italijanskom divizijom Bergamo; Prinz Eugen je grad zauzeo 27–29. septembra 1943 (izvori se razlikuju): [7. SS divizija](https://en.wikipedia.org/wiki/7th_SS_Volunteer_Mountain_Division_Prinz_Eugen), [Salvatore Pelligra](https://en.wikipedia.org/wiki/Salvatore_Pelligra), [History of Split](https://en.wikipedia.org/wiki/History_of_Split).

## Izgled krša

- Zaleđe Splita je suv krš, pretežno pod makijom i kamenjarom, najsiromašnijim stadijumom posle krčenja šume i ispaše ([Dalmatinska zagora](https://en.wikipedia.com/wiki/Zagora_(Croatia)), [Horvatić, Acta Bot. Zagreb](https://www.zobodat.at/pdf/Acta-Bot-Inst-Univ-Zagreb_10_0033-0049.pdf)). Na čistom krečnjaku se pasla stoka, a polja su bila u dolomitu i flišu. Žbunje i šuma su se proširili tek kad su sela opustela posle 1991, pa je krš 1943. bio goliji nego danas ([zrc-sazu](https://ojs.zrc-sazu.si/ags/article/download/13490/12090/40696)).
- Suve travnjake krša čine zajednice vresine (*Satureja*) i kršina (*Chrysopogon*) ([EUNIS](https://eunis.eea.europa.eu/habitats/20416)); krajem septembra, posle letnje suše, oni su požuteli.
- Suhozidi bez maltera dele polja i pašnjake i čiste kamen sa zemlje; tipičan su deo dalmatinskog pejzaža ([Google Arts & Culture](https://artsandculture.google.com/story/3gWBnHmw4fSwKA)).

## Merenja

- Teren: 64 kvadrata, svaki od 2.048 trouglova (temena na 4 m, obojena po visini); fizika ima visinu na svaki metar. Visine se računaju oko 0,6 s; kadar nije izmeren.

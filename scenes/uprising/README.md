# Uprising in Montenegro

**Okvir:** Trinaestojulski ustanak u Crnoj Gori 1941. Levo su ustanici, desno italijanska vojska; konkretna bitka nije izabrana ([činjenice](#crna-gora-jul-1941)). Dvoboj oruđima nije istorijski potvrđen; partizanski minobacač je pretpostavka igre, a avioni nad bojištem su italijanski.

**Oruđa:** svaka strana ima italijanski minobacač 81 mm.

- **Hitac.** Nišan je strm, a mina leti visokim lukom, dovoljno brzo da let ne deluje usporeno. Nišanjenje nema tajmer: W/S menja ugao, držanje Space puni snagu, puštanje ispaljuje.
- **Tempo** se bira na početku: potezni (podrazumevan) ili real time, u kome oba oruđa pucaju istovremeno, svako čim mu padne prethodni hitac, a drugi igrač koristi strelice i Enter. U potezima igra samo aktivni igrač, a potez se menja tek posle leta, eksplozije i štete.
- **AI** koristi istu fiziku i koriguje početne promašaje, a hitac pušta do 4 % pored snage koju cilja, kao igrač koji taster drži desetinku sekunde predugo ili prekratko; tako prosečan igrač dobija oko polovine mečeva ([težina](../../docs/IGRE.md#sastav-igara)).
- **Avioni.** Mina koja u letu naiđe na avion obara ga, bez kratera; oboreni avion pada, a olupina mu ostaje na polju do sledeće runde, i dotle on više ne preleće.

**Ljudi i poraz:** svaka strana ima poslužioca, strelca i zastavnika. Strelac kleči dovoljno daleko ispred minobacača da ga ni najniži hitac ne zakači; puca ka drugoj strani bez štete i uticaja na poteze. Minobacač izdrži jednu direktnu minu, a mina ubija svakog čoveka koga pogodi, i saborca. Kad poslužilac pogine, prvi preživeli, redom strelac pa zastavnik, odlazi do minobacača i postaje poslužilac; dok ne stigne, minobacač ne puca. Strana gubi rundu kad joj je minobacač uništen ili padnu svi ljudi. Nema trake zdravlja ni poruka o pogotku, jer se ishod vidi na terenu.

**Meč:** do dve dobijene runde, najviše tri. Strane naizmenično otvaraju runde; rezultat ostaje, a oruđa i nišanjenje kreću iz početka. U igri za dvojicu ishod imenuje pobednika; protiv računara poraz je gubitak meča. Dvojica igraju za jednom tastaturom; uređaj bez miša nudi samo igru protiv računara.

**Bojište:** mesta idu putem Save Kovačevića 1941: Grahovo, Vilusi, okolina Nikšića. Svaki meč počinje u Grahovu, a svaka runda uzima sledeće mesto; naslovni ekran prikazuje mesto predstojeće runde. Tlo slike je fizičko tlo jedinica i mina; na sredini polja je nizak širok humak nepravilnog oblika ([vrednosti](Main.js)), koji mine raskopavaju. Ponovljeni udari produbljuju rupe, a borci i oruđa prate novo tlo, po uzoru na Worms. Vetar deluje bez dodatnog UI-ja; zastave gledaju ka sredini i ne pokazuju vetar. Bunker je samo u prvoj rundi; žarište svake slike ima živu vatru i dim, i posle ishoda.

**Izgled bojišta:** [mirniji pejzaži i presek zemlje](../../assets/images/background/ustanak-mirno/README.md) čuvaju prepoznatljiva mesta uz jednostavnije planine, zidove i rastinje. Jasnije plavo nebo, prirodno zelenilo i topli tonovi kamena i crepa čuvaju živost palete, bez dodatnog sivljenja sepijom. Pozadina čuva proporcije pri promeni oblika ekrana; dim koristi [nacrtane pramenove](../../assets/images/game-ready/efekti/dim-pramenovi/README.md).

**Likovi:** borci, njihove animacije, minobacači i zastave su prihvaćena osnova. Svaki borac čuva lice, kapu, odeću i proporcije svog originala: zastavnik Sava i posada imaju brkove, strelac nema brkove ni bradu ([referenca](../../assets/images/scenes/uprising.webp)).

**Zvuk:** u igri protiv računara slušalac je levi minobacač i tokom računarevog poteza. U igri za dvojicu slušalac prelazi na sledećeg igrača tek pri stvarnoj smeni poteza, posle eksplozije i štete; zaglađuju se jačina i panorama, ne položaj. Nova runda postavlja početnog igrača pre prvog zvuka, pauza zamrzava prelaz, a kraj meča zadržava poslednjeg slušaoca. Za punjenje se čuje samo mehanizam, bez metalnog udara, a za požar snimak velikog požara zgrade ([poreklo](../../assets/sounds/SOURCES.md)).

<a id="crna-gora-jul-1941"></a>

## Istorija: Crna Gora, jul 1941

- **Početak i protivnik:** ustanak protiv italijanske okupacije počinje 13. jula 1941, dan posle skupštine na Cetinju koja je 12. jula pod italijanskim pokroviteljstvom proglasila „nezavisnu“ Crnu Goru ([Uprising in Montenegro (1941)](https://en.wikipedia.org/wiki/Uprising_in_Montenegro_(1941))). Brzo se diže oko 32.000 naoružanih ljudi.
- **Tok:** ustanici oslobađaju veća mesta, među njima Berane, gde su zajedno sa komunistima učestvovale i snage Pavla Đurišića; zarobljeni italijanski vojnici drže se u logorima u Danilovgradu, Beranama, okolini Nikšića i na Brezi kod Kolašina ([Istorijski zapisi](https://istorijskizapisi.me/wp-content/uploads/2022/04/19-B-Miljic-231-253.pdf)).
- **Nikšićki srez:** julske borbe i jesenji nastavak borbi u srezu, uz Grahovo i Viluse ([Nenad Perošević, *Nikšićki srez u ustanku 13. jula*, str. 133–134 i 137–138](https://istorijskizapisi.me/wp-content/uploads/2022/04/12-N-Perosevic-129-142.pdf#page=5)).

## Merenja

- Pre Starta (`npm run load-size`): 5,8 MB na disku, 5,3 MB preko mreže sa gzip-om. Slike se sabijanjem ne smanjuju.

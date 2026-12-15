# Trieste Operation (Za Trst)

**Okvir:** T-34-85 sa oznakom Druge tenkovske brigade napreduje prema Trstu u završnim operacijama 1945 ([polazište](#lika-rijeka-istra-i-trst-martmaj-1945)). Četiri etape redom trase: Lika, Senj i primorje, Rijeka, Trst.

**Igrači:** jedan igrač bira tenk ili avion, a drugo vozilo vodi računar; dvojica dele tastaturu ([levi i desni igrač](../../core/io/keys.js)), prvi u izabranom vozilu, drugi u drugom. Za dvojicu su napadi iz vazduha češći. Računarov tenk vozi i gađa kao igrač ([ColumnTank](ColumnTank.js)): drži kolonu u pokretu, prvo gađa naoružane neprijatelje na zemlji, beži od bombe i ne nabija se na vozila.

- **Avion** je partizanski Spitfire Mk Vc, samo pratnja: obara nemačke avione i gađa vozila ispred kolone topovima od 20 mm, koji probijaju oklop i ne ostaju bez municije, i bombama; nema zadnjeg strelca. Avion koji dotakne put se ruši, jer na putu nema aerodroma.
- **Ishod.** Igra je dobijena kad tenk sa pešadijom uđe u Trst, a izgubljena kad tenk padne; kad sam igrač leti, i kad padne njegov avion, a u igri za dvojicu tenk nastavlja bez aviona.

**Talasi:** svaka etapa je teža od prethodne, kao nivoi u Visu ([talasi](waves.js)). U Lici dolaze pojedinačni lovci, laka vozila i bunkeri pored puta; u Senju par lovaca pa Ju 87, oklopna kola i protivtenkovski top; u Rijeci Ju 87 sa lovcem pratnje, polugusenice, Marder i zaplenjena Somua; pred Trstom He 111 sa lovcem, polugusenice i jedna Somua. Izvori odbranu Trsta opisuju kao pešadiju, policiju i uporišta, a Luftwaffe je 1945. nad Jugoslavijom bila slaba, pa nema Tigra, Elefanta ni jata bombardera ([težina](../../docs/IGRE.md#sastav-igara)). Novi talas aviona kreće kad prethodni nestane ili mu istekne vreme, posle kratkog predaha.

**Neprijateljska vatra:** neprijatelj na zemlji puca na tenk tek kad je tenk u dometu njegovog oružja, a nišan mu polako vijuga do 5 m oko tačke pogotka, dužinom puta i po visini, pa granata ode preko tenka ili padne ispred njega. Nišan štuke vijuga do 12 m duž puta, jer bombe nikad nisu bile precizne (vlasnik). Sd.Kfz. 231 puca iz topa 20 mm do 30 m daleko i jednom u 0,75 s, kao oklopni automobil.

**Pešadija:** borci Četvrte armije prate tenk i pucaju dok je neprijatelj na zemlji u kadru; neprijatelj ih gađa i mogu da poginu. Dok je tenk živ, za svakog palog stiže pojačanje odpozadi, jedno po jedno ([pratnja](Escort.js)). Jedna iz pratnje je partizanka sa Stenom, koja puca brzinom automata, jače od pušaka.

**Sudari:** tenk gazi lakša vozila, a sudar sa drugim tenkom nanosi veliku obostranu štetu i zaustavlja preživele, po [zajedničkim pravilima mašina](../../docs/ARHITEKTURA.md#gradivni-blokovi).

**Pozadina:** postojeće kuće, crkva, drveće i oblaci grade četiri varijante [slojevitog pejzaža](Route.js): šumovitiju Liku sa višim obrisima brda, Senj sa morem u daljini, gušće naselje nad zalivom kod Rijeke i gradski prilaz Trstu. Paleta i gustina kuća se postepeno pretapaju na granicama etapa, dok put, ciljevi, sudari i razmere aktera ostaju isti. To je stilski prikaz trase postojećim artom, bez rekonstrukcije tačnih zgrada i položaja.

**Iscrtavanje:** nebo, more i postojeće svedene slike zgrada pripremaju se pri učitavanju; slike dekoracije sasvim van vidljivog prostora preskaču se. U istom izdvojenom završnom pejzažu to smanjuje broj Canvas `drawImage` poziva sa 48 na 27, sa potpuno istim pikselima. To je broj poziva za taj sloj, ne mera FPS-a uređaja.

**Vizuelna provera:** pregledane su sve četiri etape, gužva sa postojećim sastavom završnog talasa, završni ekran, široki i 4:3 prikaz i emulirani dodirni prikaz. Kasnije etape, gužva i kraj namenski su postavljeni za proveru izgleda; to nije dokaz pobede kroz celu partiju, balansa ili mobilne igrivosti. Unit testovi nisu pokrenuti.

<a id="lika-rijeka-istra-i-trst-martmaj-1945"></a>

## Istorija: Lika, Rijeka, Istra i Trst, mart–maj 1945

Prva tenkovska brigada u sastavu Četvrte armije nastupa prema Trstu 1945 ([Vojno delo, Oklopne jedinice, str. 143](https://www.vojnodelo.mod.gov.rs/multimedia/file/vojna_biblioteka/vbnp-32-1962-1_deo-1-230.pdf)); članci ispod brigadu imenom ne pominju.

- **Lika:** Ličko-primorska operacija, 20. mart – 15. april 1945; 4. armija zauzela je Gospić, Perušić, Lički Osik i Otočac. Branili su nemački XV brdski korpus (392. i 373. hrvatska pešadijska divizija) i 10. i 11. divizija NDH ([Lika-Primorje operation](https://en.wikipedia.org/wiki/Lika-Primorje_operation)).
- **Senj i primorje:** članci ne opisuju Senj posebno, samo da je 4. armija u martu i aprilu oslobodila „čitavu Liku s primorjem”, uz Pag i Rab, a 16. aprila napala na frontu Lokve–Kraljevica protiv nemačke 237. divizije ([Riječka operacija](https://sh.wikipedia.org/wiki/Rije%C4%8Dka_operacija)). Detalje proveriti pre crtanja etape.
- **Rijeka:** 16. april – 6. maj 1945; nemački 97. korpus (237. i 188. divizija i borbene grupe) držao je jaku utvrđenu liniju na zapadnoj obali Rječine; 19. divizija oslobodila je Sušak 21. aprila, a Nemci su napustili Rijeku u noći 2/3. maja, porušivši obalu u centru ([Riječka operacija](https://sh.wikipedia.org/wiki/Rije%C4%8Dka_operacija)).
- **Istra:** 188. brdska divizija je u Istri od februara 1944. do kraja rata, protiv VII i IX slovenačkog i XI hrvatskog korpusa ([Bandenkampf 0130](https://bandenkampf.blogspot.com/2016/01/bk0130.html)).
- **Trst:** 30. april – 3. maj 1945; branili su delovi 97. korpusa, policijski SS puk, snage Italijanske Socijalne Republike i četnička Dinarska divizija, u uporištima Palata pravde, tvrđava Sv. Justa i Opčine; pokretna grupa tenkova, motorizovane pešadije i artiljerije stigla je preko Divače ([Tršćanska operacija](https://sh.wikipedia.org/wiki/Tr%C5%A1%C4%87anska_operacija), [Race for Trieste](https://en.wikipedia.org/wiki/Race_for_Trieste)).

T-34-85 Druge brigade predstavlja igrača kao likovni izbor. Borbe za Trst vodila je Prva tenkovska brigada, a Druga je u grad stigla posle borbi. [Fotografija ulaska 21. maja 1945, str. 46](https://arhivvojvodine.org.rs/wp-content/uploads/2025/01/Oklopne-jedinice-JNA_compressed.pdf#page=46).

T-34-85 i Panzer IV koriste prethodne sudarne mere, osu i dužinu cevi, brzinu, zdravlje i snagu vozila koja zamenjuju. Interni borbeni profil tiger-i zadržan je radi očuvanja balansa. Raspored talasa ostaje u [waves.js](waves.js). Panzer IV zamenjuje izgled nemačkog tenka gde ga pozivalac zatraži. [Priključak arta](Main.js).

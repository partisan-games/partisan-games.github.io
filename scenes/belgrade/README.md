# Liberation of Belgrade (Otpisani)

**Okvir:** „Povratak otpisanih”: ilegalci u Beogradu 1944, u borbama za oslobođenje grada ([činjenice](#beograd-oktobar-1944)). Serija je igrani film, a uloga ilegalaca umetnički okvir, ne istorijska tvrdnja. Muzika iz serije je neprostorni sloj.

**Igra:** pucačina po uzoru na mehaniku Operation Wolf.

- **Ulice.** Prizor sam klizi kroz četiri ulice, redom borbi: Bulevar kralja Aleksandra, Terazije sa Palatom Albanijom, Kalemegdan i Savski most.
- **Etapa** traje dok igrač ne obori zadati broj Nemaca (15, 18, 18 i 21, da prosečan igrač pobedi u oko polovini partija, [težina](../../docs/IGRE.md#sastav-igara)), koji izlaze na vrata, iza zaklona, u prozorima ili prelaze ulicu ([ulice](streets.js)).
- **Vozila.** Po etapi ulicu prelazi jedno nemačko vozilo: Panzer III na Bulevaru i mostu, Sd.Kfz. 222 na Terazijama, Sd.Kfz. 251 na Kalemegdanu; puca dok je na vidiku, ali jedan prolaz ne može sam da ubije igrača. Metak u komandira koji viri iz kupole Panzera obara njega, a tenk vozi dalje.
- **Trajanje.** Borba je ravnomerno teža i sporija nego na početku (vlasnik): pogodak obori Nemca u dva od tri slučaja, a svaki pogodak u igrača nanosi dve trećine štete.

**Molotovljevi kokteli** (desni klik ili dugme na dodir) obaraju pešake oko mesta gde se flaša razbije, i iza zaklona, i pale vozilo u koje padnu: ono stane, prestane da puca i za nekoliko sekundi izgori u olupinu ([vrednosti](../../core/actor/vehicles/CrossingVehicle.js)). Sanduci na ulici dopunjuju municiju i koktele.

**Crvena armija:** jednom po ulici, kad nema nemačkog vozila, T-34-85 prođe u suprotnom smeru i obori nekoliko Nemaca; oni se računaju u kraj etape, ali ne u igračev rezultat.

**Završni izgled:** crno-bele panorame zadržavaju dokumentarni karakter, a akteri svoje prihvaćene boje. Diskretna kontaktna senka vezuje stopala i točkove za ulicu; borci u prozorima i iza zaklona ne crtaju senku preko fasade. [Panorama](Panorama.js) iscrtava samo vidljivi segment fotografije sa zaglađivanjem pri umanjenju, bez pomeranja vrata, prozora, meta ili njihovih maski.

**Vizuelna provera:** pregledane su sve četiri ulice, nemačka vozila, požar i olupina, završni ekran, široki i 4:3 prikaz i emulirani dodirni prikaz. Kasnije ulice, vozila i kraj namenski su postavljeni postojećim metodama za proveru izgleda; to nije potvrda prolaska cele igre ili mobilne igrivosti. Unit testovi nisu pokrenuti.

<a id="beograd-oktobar-1944"></a>

## Istorija: Beograd, oktobar 1944

- **Tok:** borbe za Beograd traju od 12. do 20. oktobra 1944, posle tri godine i sedam meseci okupacije; jedinice NOVJ i Crvene armije napreduju sa Avale ka centru, pod Pekom Dapčevićem i maršalom Tolbuhinom ([Kosovo online](https://www.kosovo-online.com/vesti/drustvo/na-danasnji-dan-u-drugom-svetskom-ratu-oslobodjen-beograd-20-10-2023)). Istoričari dele operaciju na tri faze, sa slabom saradnjom saveznika u prvoj ([Vreme](https://vreme.com/vreme/nasi-tragicni-slavni-i-veliki-dani)).
- **Gubici:** na Groblju oslobodilaca Beograda sahranjena su 2.944 pripadnika NOVJ i 961 borac Crvene armije ([Vreme](https://vreme.com/?p=4491402)).
- **Branioci:** komandant nemačke 1. brdske divizije general Walter Stettner pogiba kod Beograda u oktobru 1944 ([Bandenkampf 0129](https://bandenkampf.blogspot.com/2016/01/bk0129.html)).

# Bihać Republic

**Okvir:** obilazak Bihaća krajem 1942, posle oslobođenja, u vreme Prvog zasedanja AVNOJ-a ([činjenice](#bihać-novembar-1942)). Parole i plakati odgovaraju slobodnoj teritoriji u kasnu jesen 1942. Crvena armija stiže tek 1944, pa je o njoj samo parola iščekivanja „CRVENA ARMIJA DOLAZI!”, latinicom i ćirilicom.

## Pravila

Bihać je među glavnim igrama na naslovnoj, na hronološkom mestu posle Partisan Railway. [Razgovor](Dialogue.js) ostaje otvoren dok igrač ne potvrdi **Continue**; nema tajmera za čitanje. Dok se čita, likovi i kretanje miruju, a drugi razgovor ne može da zameni postojeći. Potvrda vraća upravljanje, dok odlazak i povratak ponovo pokreću sagovornikovu poruku.

Avantura bez borbe: igrač traži gde se sastaje AVNOJ. Lik progovori kad mu igrač priđe, porukom na ekranu, i ponovi je kad se igrač vrati; ko još nije na redu kaže da je zauzet. Redom ga upućuju dalje: stražarka na polazištu u narodni odbor, službenik odbora s lecima kod učiteljice tečaja opismenjavanja, učiteljica kod kurira, kurir s izveštajem u Vrhovni štab, a Tito, u izgledu komandanta iz 1942, kaže da je zasedanje u dvorani kod Klostera (vlasnik). Odbor i štab imaju natpis, a dvorana stoji iza izlaza iz lavirinta: vrata su zatvorena dok Tito ne pošalje igrača, a ulazak u dvoranu je pobeda. Likovi su izmišljeni, umetnička rekonstrukcija.

<a id="bihać-novembar-1942"></a>

## Istorija: Bihać, novembar 1942

- **Oslobođenje:** jedinice NOVJ oslobodile su Bihać 4. novembra 1942; izveštaji operacije beleže i zaplenjene protivtenkovske topove ([dokumentarna zbirka](https://znaci.org/00003/501.pdf)).
- **AVNOJ:** 26. i 27. novembra 1942. u Bihaću je održano Prvo zasedanje AVNOJ-a, a grad je bio središte Bihaćke republike, slobodne teritorije do početka 1943 ([AVNOJ](https://sh.wikipedia.org/wiki/AVNOJ)).
- **Dvorana:** zasedanje je održano u sali depadansa zgrade Kloster, podignutog 1939, u kojoj je od 1952. Muzej Prvog zasjedanja AVNOJ-a ([Zgrada Klostera i Zgrada I zasjedanja AVNOJ-a](https://bs.wikipedia.org/wiki/Zgrada_Klostera_i_Zgrada_I_zasjedanja_AVNOJ-a), [Zavod USK](https://www.kulturnonaslijedjeusk.ba/bs/clanak/zgrada-kloster/54)). Prema ratnom dnevniku Vladimira Dedijera, salu su uredili za nekoliko dana; na zidovima su bili veliki portreti Staljina, Čerčila i Ruzvelta i zastave savezničkih zemalja ([odlomak dnevnika](https://yu-nostalgija.com/vladimir-dedijer-dosao-je-veliki-dan/)). Prisustvovala su 54 delegata, a predsednik je bio dr Ivan Ribar ([Antifašistički vjesnik](https://www.antifasisticki-vjesnik.org/hr/kalendar/11/26/248/)). Veličina sale, bina, sto predsedništva, klupe, parola iznad bine i raspored portreta sa zastavama na zadnjem zidu u igri su rekonstrukcija bez izvora ([slike](../../assets/images/game-ready/bihac-avnoj-hall/), [poreklo](../../assets/images/sources/scenes/bihac-avnoj-hall/generation.json)).
- **Vrhovni štab:** zgrada štaba u Bihaću nije nađena u izvorima; štab u igri je rekonstrukcija.
- **Oklop branilaca:** izveštaj o oslobođenju beleži zaplenjene protivtenkovske topove; model tenka branilaca nije potvrđen ([dokumenti operacije](https://znaci.org/00003/501.pdf)).

## Merenja

- Pre Starta (`npm run load-size`): 5,3 MB na disku, 3,2 MB preko mreže sa gzip-om.
- Kadar na telefonu (mobile-check ili probe sa `--touch`, bez senki): 66.000 trouglova.

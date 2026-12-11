# Vožnja za Split

Kurir u otetim nemačkim oklopnim kolima, septembra 1943, vozi preko dalmatinskog krša do štaba u Splitu i nosi vest da sa Mostara nadire SS divizija Prinz Eugen.

## Pravila

- Igrač prolazi pet orijentira redom (kamena gromada ili usamljeno drvo, ne trkačke zastavice; vlasnik), gromade su nepomične prepreke svog oblika, a oko njih leži kamenje od 50–250 kg koje vozilo razbacuje, preko dve skakaonice, i stiže do kamene kuće štaba; [put](route.js) i vreme od 3 minuta su prva procena, nisu izmereni u vožnji.
- Na početku igrač bira oteta oklopna kola iz [bazena](../../data/ww2Vehicles.json): Sd.Kfz. 222, Sd.Kfz. 231, Sd.Kfz. 233 ili Panhard 178 (Kübelwagen je izbačen; vlasnik). Masa i snaga su iz [modelStatistics](../../data/modelStatistics.json), a vučna sila raste sa konjskim snagama kao kod Kübelwagena prve verzije (1900 N za 25 KS). Fizika kotrlja četiri nevidljiva točka, na prvoj i poslednjoj osovini, a točkovi modela se okreću i skreću prema vožnji ([ArmoredCar.js](ArmoredCar.js)). 222 je fotografisan u Splitu septembra 1943, a 233 je tada bio u Splitu kod grenadirskog puka 92.
- Slike izbora pravi [choice-picture.py](../../scripts/choice-picture.py) (222, 231 i Panhard okrenuti za 0°, 233 za 90°, svi bliže nego bombarderi Ratweeka, sa 1,45 umesto 1,9 dijagonale modela, da se vozila vide krupno).
- Poraz: istekne vreme ili se vozilo prevrne.
- Tekstovi u [texts.js](../texts.js) su privremeni.

## Istorija

- Posle kapitulacije Italije partizani su držali Split zajedno sa italijanskom divizijom Bergamo; Prinz Eugen je grad zauzeo 27–29. septembra 1943 (izvori se razlikuju): [7. SS divizija](https://en.wikipedia.org/wiki/7th_SS_Volunteer_Mountain_Division_Prinz_Eugen), [Salvatore Pelligra](https://en.wikipedia.org/wiki/Salvatore_Pelligra), [History of Split](https://en.wikipedia.org/wiki/History_of_Split).

## Merenja

- Teren: [lak model](../../assets/models/nature/wiki-smooth-terrain/README.md) od 5.732 trougla; kadar posle zamene nije izmeren.

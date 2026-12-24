# SU-76

[model.glb](model.glb) je vlasnikov `su-76.glb`, sovjetsko lako samohodno oruđe sa topom ZIS-3 od 76,2 mm, otvorenog borbenog odeljenja. Autor [heska075](https://sketchfab.com/heska075), [izvorna stranica](https://sketchfab.com/3d-models/su-76-3a78b1e287974ba4b60e1326c51451ae). Napred je +x, pa je ugao `right`. Razmera je po dužini i širini ([Wikipedia](https://en.wikipedia.org/wiki/SU-76)), jer antena nadvisuje krov. U katalogu je zasebna stavka iz [bazena](../../../../data/ww2Vehicles.json), a nije u nivoima.

Top je pokretan kao kod samohodnog oruđa ([glb-turret.py](../../../../scripts/glb-turret.py)): štit sa zaštitom iza njega je čvor `turret`, koji se okreće samo 15° levo i desno (`traverse`), a cev sa zatvaračem i kolevkom sa povratnim cilindrima je `gun`, od −5 do +15° ([Osprey, SU-76M](https://www.ospreypublishing.com/us/discover/osprey-publishing/machine-of-the-month/su-76m), [Wikipedia](https://en.wikipedia.org/wiki/SU-76)).

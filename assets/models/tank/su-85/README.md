# SU-85

[model.glb](model.glb) je vlasnikov `low-poly_su-85_soviet_tank.glb`, sovjetski lovac tenkova iz 1943, bez slika; boje su iz [paint-vehicles.py](../../../../scripts/paint-vehicles.py). Niži je od pravog, pa je u igri meren po dužini sa topom, 8,15 m. Autor [vladrompus](https://sketchfab.com/vladrompus), [izvorna stranica](https://sketchfab.com/3d-models/low-poly-su-85-soviet-tank-ef62620924434eec9b6be2f7d53de9bf). U katalogu je zasebna stavka iz [bazena](../../../../data/ww2Vehicles.json), a nije u nivoima.

Top je pokretan kao kod samohodnog oruđa ([glb-turret.py](../../../../scripts/glb-turret.py)): čvor `turret` je samo osa koja se okreće 10° levo i desno (`traverse`), a maska sa cevi je `gun`, od −3 do +20° ([quartermastersection.com, SU-85](https://www.quartermastersection.com/russian/afvs/827/SU-85)). Gusenice još nisu traka koja klizi.

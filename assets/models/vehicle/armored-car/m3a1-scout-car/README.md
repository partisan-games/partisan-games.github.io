# M3A1 Scout Car

[model.glb](model.glb) je američka oklopna kola M3A1 Scout Car sa mitraljezom M2 na šini, STL za štampu u razmeri oko 1:100 (`White_M3_Scout_Car.stl`, sa Telegrama), jedan komad od 25.380 trouglova. Partizani su dva imali u 1. tenkovskoj brigadi 1944–1945 ([oklopna vozila](../../../../../data/theatre/armoredVehicles.json)).

Pre sažimanja su izdvojene gume: četiri točka (prsten 3,2–5,1 oko osovina, 7,5–10,2 od sredine) i rezervni pozadi (3,05–4,85 oko njegove ose, sa dugim trouglovima ivice naplatka). Trup je smanjen [stl-decimate.py](../../../../../scripts/stl-decimate.py) binarnom pretragom po snimcima: 22.671, 19.700 i 18.250 izgledaju isto, a na 17.500 i 16.800 zakivci postaju krstići, pa ostaje 18.250 (bez rezervne gume 17.550). Zupci naplatka rezervnog točka su iz štampe.

Štampani točkovi, srasli sa naplatcima i blatobranima, zamenjeni su točkom BA-64 ([wheel.glb](../ba-20/wheel.glb)), smanjenim sa 20,94 na 10,1 ([glb-wheel-reuse.mjs](../../../../../scripts/glb-wheel-reuse.mjs)); točkovi se okreću, a prednji skreću ([glb-wheels.py](../../../../../scripts/glb-wheels.py)). Mitraljez nije izdvojen, jer je na šini, a ne u kupoli. Boja je *Olive Drab*, gume crne ([paint-vehicles.py](../../../../../scripts/paint-vehicles.py)); crvene zvezde ([dodaci](../../../../../data/markings.json)), kao na Stjuartima 1. tenkovske brigade, su na zadnjim bočnim pločama, između zakivaka, 3,2 mm. Posle boja su senke u uglovima i Draco.

Jastuci i nasloni sedišta imaju zaseban mat materijal `seat-leather`, u prigušenoj smeđoj `#6e6048` iz sačuvane [palete Willysa MB](../../../../images/sources/vehicles/willys-seat-leather/palette.png), po vlasnikovom izboru. Metalna postolja, pod, pregrade i pokretni točkovi zadržavaju svoje materijale. [Priprema presvlaka](paint-seats.py) samo preraspoređuje postojeće trouglove, a [otisci i provera](seats.json) čuvaju rezultat. Boja je likovni uzor, bez istorijske tvrdnje o vrsti presvlake.

Ima 18.794 trougla, materijala 3, bez slike; fajl oko 152 KB. Napred je −z. U [bazenu vozila](../../../../../data/ww2Vehicles.json) dobija pravu dužinu, 5,62 m, pa je visok 2,08 m.

Skrivene strane i naličja [model.glb](model.glb) skinuti su [glb-without-backfaces.py](../../../../../scripts/glb-without-backfaces.py) i [glb-without-hidden.py](../../../../../scripts/glb-without-hidden.py), sa 18.794 na 17.769 trouglova; delovi koji se pomeraju ostali su celi, a snimci iz osam uglova su isti.

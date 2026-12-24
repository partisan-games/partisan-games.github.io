# Martin B-26 Marauder

[model.glb](model.glb) je američki dvomotorni srednji bombarder B-26 Marauder, sa gornjom kupolom sa dva mitraljeza i dva mitraljeza u repu. Izvor je [„Martin B-26 Marauder "Flak-Bait"”](https://sketchfab.com/3d-models/martin-b-26-marauder-flak-bait-17accb11f1f1430ebbd99caec8d97797) autora [Spark_Customs](https://sketchfab.com/Spark_Customs), CC BY 4.0. U katalogu je među avionima, a u [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila.

Izvor ima jedan materijal bez slike, a boju nose boje temena: bledozelena gornja i skoro bela donja strana, sa crvenim natpisom „Flak-Bait” aviona 9. vazduhoplovne armije. Te boje nisu istorijske, pa su skinute, a model je obojen kao B-26 12. vazduhoplovne armije nad Jugoslavijom ([izvor boje](../../../../docs/references/ww2-yu/avijacija/README.md)): Olive Drab odozgo, Neutral Gray odozdo, staklo nosa, kabine, gornje kupole i repa, crne elise ([GLB_COLOURS](../../../../scripts/paint-vehicles.py)), pa senke u uglovima. Natpis „Flak-Bait” ostaje kao reljef na nosu, u boji trupa. Oznake (zvezda sa prečkama) idu iz [markings.json](../../../../data/markings.json).

Elise sa tri lopatice su čvorovi `propeller-1` (leva) i `propeller-2` (desna), odsečeni od motora ispred zvezdastog motora; ishodište im je u sredini kape. Model je u malim jedinicama (raspon 0,271), a nos gleda ka +x. Prema pravom rasponu od 21,64 m trup ispada dugačak 20,3 m, a pravi je 17,8 m: autor je trup izdužio.

Trouglovi: 142.532 u izvoru, 118.945 posle skrivenih strana, 33.757 posle sabijanja [glb-attribute-simplify.mjs](../../../../scripts/glb-attribute-simplify.mjs). Sabijanje ide pre podele na gornju i donju boju, jer njihova granica zaključava ivice (posle podele ostaje 59.463). Sabijanje staje na istom broju za svaki prag od 0,002 do 0,01, sa stvarnom greškom 0,0003, pa granica izgleda nije dostignuta; snimci se od izvora razlikuju u najviše 0,02 % piksela. [glb-decimate.py](../../../../scripts/glb-decimate.py) staje na oko 89.000.

Fajl: 7.218.700 → 239.028 bajtova. Ima četiri materijala (boja, donja strana, staklo, elisa) i pet delova.

Završna mreža ima 25.594 umesto 33.757 trouglova. GLB je smanjen sa 239.028 na 208.548 bajtova. Mreža je olakšana uz zasebne materijale za gornju i donju boju. Staklo i elise izuzeti su iz sabijanja. U katalogu su proverene četiri zasebne oznake.

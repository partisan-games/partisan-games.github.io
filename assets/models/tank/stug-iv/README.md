# StuG IV

[model.glb](model.glb) je Sturmgeschütz IV iz Blender scene „StuG IV WW2 Tank Destroyer (updated)” (Blender fajl iz Downloads-a, autor i licenca nisu navedeni u fajlu). Scena je izvezena bez svetala i kamere, sa ugašenim glačanjem (Subdivision) i primenjenim ogledalima: 409.171 trougao.

Smanjivanje projektnim skriptom ne skida ništa, jer bi svaki rez promenio senčenje, pa su najteži delovi smanjeni kao zasebne mreže pymeshlab-om ([stl-decimate.py](../../../../scripts/stl-decimate.py)) i vraćeni u scenu, glačani do 30°: glavčine točkova (79.200 → 4.000), mitraljez (78.272 → 2.000), rešetke ventilacije (77.440 → 3.000), noseći točkovi (po 1.984 → 1.000), povratni valjci, lenjivci, pogonski i rezervni točkovi i rezervoar. Gusenice su trake ([skript](../../../../scripts/glb-belts.py)) sa 99 karika, kao gusenica Panzera IV na čijem je trupu građen. Posle uklanjanja skrivenih strana model ima 45.192 trougla; kundak mitraljeza, koji u izvoru lebdi iznad vozila, obrisan je.

Boja je Dunkelgrau ([skript bojenja](../../../../scripts/paint-vehicles.py)), rešetke tamnije, mitraljez crn. Krstovi stoje na srednjoj ploči bočnih štitova (Schürzen); lica štitova bila su delom okrenuta ka trupu, pa su okrenuta ka spolja, jer se oznaka lepi samo na lica okrenuta ka njoj. Senke u uglovima su ispečene, a fajl je komprimovan Dracom, 368 KB.

Meren je po visini 2,20 m ([Wikipedia](https://en.wikipedia.org/wiki/Sturmgesch%C3%BCtz_IV)); dužina sa topom izlazi 6,9 m (stvarno 6,7 m). Napred je +x, pa `noseDeg` 90, kao StuG III G. Top ne okreće, jer ni pravi jurišni top nema kupolu.

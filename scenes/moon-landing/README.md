# Moon Landing

Igrač ograničenim gorivom upravlja mesečevim modulom i pokušava da bezbedno sleti na pokretnu platformu. Uspešno sletanje je pobeda; oštećenje pri sletanju, nestanak goriva ili odlazak van prostora igre daju poraz ([letelica](../../core3d/objects/Lander.js), [scena](Main.js)).

**Kadar:** letelica i obeležena platforma su prvi plan. Postojeća prstenasta stanica je manja i dalje u pozadini, da njeni zidovi ne preuzmu čitav prikaz i ne sakriju crno nebo oko cilja. Menjaju se samo njena scenska razmera i mesto; letelica, platforma, gravitacija, gorivo i sudari ostaju isti. Konture se mogu uporediti parametrima `?outline=on` i `?outline=off`, bez menjanja osnovnog izbora.

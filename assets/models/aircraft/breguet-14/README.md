# Breguet 14

[model.glb](model.glb) je francuski dvokrilac iz STL-a `Breguet_14.stl`. Nije leteo u ovom ratu, ali zamenjuje Breguet 19 Kraljevine i NDH, kojim je Rudi Čajavec 1942. preleteo partizanima, a za koji nemamo model (vlasnik). Podatke mu daje [statistika](../../../../data/modelStatistics.json), a u [bazenu aviona](../../../../data/ww2Aircraft.json) ima raspon Breguet 14.

„Čajavec · 1942” je rekonstrukcija izgleda Bregueta XIX broj 4521 na postojećem Breguetu 14. [Atlas](cajavec-1942/airframe.webp) prati zeleno platno sa rebrima i šavovima sa kolor profila, uz zaseban crtež obloge motora, metalnih delova, guma i drvene elise. Profil je uzor za boje, a crno-bela fotografija olupine je dokumentarni izvor. [Antifašistički Vjesnik](https://antifasisticki-vjesnik.org/hr/kalendar/6/4/236/)

Partizanske oznake koriste zasebne dodatke: crvene petokrake bez obruba, bele trake na gornjem krilu i broj 4521 na bokovima. Donje petokrake pripadaju postojećoj rekonstrukciji oznaka, a kolor profil prikazuje gornje. Podrazumevane su partizanske oznake, uz dostupan izbor NDH. Izgled „Osnovna” koristi prvobitne boje materijala.

Platno i obloga motora koriste [projektnu sivomaslinastu](../../../../docs/OBRADA-3D.md#istorijska-boja) kao zajedničku paletu sa [Potezom 25](../potez-25/README.md). Svaki avion ima svoj crtež rebara, šavova i habanja.

Trup i krila imaju sabijenu mrežu sa 6.164 trougla ukupno, umesto 9.760. [Meshoptimizer](../../../../scripts/glb-attribute-simplify.mjs) koristi režim `permissive` sa pragom `.002`, uz izuzetu elisu i zaključane otvorene ivice. Na višim pragovima vide se pregibi u senčenju krila i promene spojeva upornica. Oznake, upornice i trap provereni su iz istih uglova u katalogu.

# Steyr RSO

[german-dunkelgrau.glb](german-dunkelgrau.glb) je [Steyr RSO/01](https://sketchfab.com/3d-models/steyr-rso01-b31001851855484f9321b1001242bb8a) (Basic Hsu, CC-BY-4.0), nemački gusenični tegljač Raupenschlepper Ost, prebojen iz kamuflaže peska i zelene u Dunkelgrau ([skript](../../../../../scripts/glb-dunkelgrau-variant.py)). Visina 2,53 m ([Wikipedia](https://en.wikipedia.org/wiki/Raupenschlepper_Ost)). U [bazenu vozila](../../../../../data/ww2Vehicles.json) i katalogu: Kamioni.

Drveni pod i unutrašnje stranice sanduka su obojeni sivom bojom unutrašnjosti umesto slike drveta (vlasnik). Mreža je [sabijena](../../../../../scripts/glb-decimate.py) sa 35.688 na 16.328 trouglova (`--texels 1 --shading 3 --tolerance .004`), a fajl sa 577.588 na 343.780 B. Granica izgleda: na `--tolerance .005` krov kabine gubi ivicu ploče; meshoptimizer sa zaključanim ivicama ([glb-attribute-simplify.mjs](../../../../../scripts/glb-attribute-simplify.mjs)) ide samo do 28.396 trouglova.

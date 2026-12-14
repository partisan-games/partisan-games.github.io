# North American P-51 Mustang (2)

[model.glb](model.glb) je američki lovac P-51D iz STL-a za štampu u razmeri 1:200 iz paketa „Battle planes of WWII, Vol. 1” (88.818 trouglova, jedan komad, bez stajnog trapa i lopatica elise). Ima urezane linije limova, kojih [prvi P-51](../north-american-p-51-mustang/README.md) nema, a skoro je iste težine (vlasnik: više detalja vredi malo veće težine). [Smanjen je](../../../../scripts/stl-decimate.py) na 12.000 trouglova, prema snimcima izbliza: na 10.000 se lomi vetrobran. [Skript](../../../../scripts/stl-to-glb.py) ga je napravio sa `12000 Z`; nos mu je ka +z.

Četvorokraku elisu prečnika 3,4 m crta igra (`drawnPropeller`). Kabina u kutiji `-1.9,8.8,-3.5:1.9,11.5,6.5` je staklo ([glb-aircraft-parts.py](../../../../scripts/glb-aircraft-parts.py)), a ostalo je u prirodnom aluminijumu američkih lovaca od 1944, približno ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)), sa zvezdom i prečkama na bokovima trupa ([markings.json](../../../../data/markings.json)); senke u uglovima daje [glb-bake-occlusion.py](../../../../scripts/glb-bake-occlusion.py).

Ima 11.999 trouglova, bez slike; fajl 91 KB. U [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila, 11,28 m, i naoružanje prvog P-51. U katalogu je „North American P-51 Mustang (2)”.

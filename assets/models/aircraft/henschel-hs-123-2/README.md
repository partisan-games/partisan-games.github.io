# Henschel Hs 123 (2)

[model.glb](model.glb) je nemački jurišni dvokrilac Hs 123, isti tip kao [Henschel Hs 123](../henschel-hs-123/README.md), ali sa slikom: kamuflaža odozgo, svetloplava donja strana i krstovi su naslikani, pa nema oznaka iz [markings.json](../../../../data/markings.json). Izvor je GLB „German Henschel HS 123 Dive Bomber” od 80.599 trouglova.

[glb-decimate.py](../../../../scripts/glb-decimate.py) ga je sabio na 20.793 trougla sa `12000 --texels 1 --shading 3 --tolerance .01`; sa strožim granicama ostaje na 72.000. Snimci pre i posle izgledaju isto. Slike su smanjene na 512 px ([shrink-glb-textures.py](../../../../scripts/shrink-glb-textures.py)) i pretvorene u WebP ([glb-textures-webp.py](../../../../scripts/glb-textures-webp.py)), pa Draco.

Izvor trupu, točkovima i nekim sitnim delovima ne daje koordinate slike, pa ih slika ne boji i u igri su sivi. Ti delovi su zato dobili boje kao [prvi Hs 123](../henschel-hs-123/README.md): RLM 71 odozgo, a RLM 65 na stranama okrenutim nadole ([paint-vehicles.py](../../../../scripts/paint-vehicles.py)); krila i rep zadržavaju naslikanu kamuflažu i krstove. Dvokraka elisa bila je deo trupa, a igra je okretala tri tanke šipke ispred haube. Elisa sa glavčinom (687 trouglova, delovi trupa koji štrče ispred haube) zato je u Blenderu odvojena u čvor `Propeller_1`, sa sopstvenim uspravnim osama, a šipke su ostale nepokretne u čvoru `Struts`. Posle toga dolaze senke u uglovima i Draco.

Izvor nije bio centriran, pa je ceo model pod čvorom `Hs123`, pomeren tako da stoji na zemlji sa sredinom na osi. Fajl ima 332 KB. Nos mu je ka +z. U [bazenu aviona](../../../../data/ww2Aircraft.json) ima pravi raspon krila, 10,5 m, i isto naoružanje kao prvi Hs 123.

Model je stajao kao na zemlji, osovinom elise 10,9° naviše, pa je u letu spuštao rep; ispravljen je tako da osovina bude vodoravna ([postupak](../../../../docs/OBRADA-3D.md#suvišni-delovi-i-pogrešan-položaj)), a visina u bazenu (`size`) i mesta oružja preračunati su da raspon i oružje ostanu isti:

```
node scripts/glb-level-propeller.mjs assets/models/aircraft/henschel-hs-123-2/model.glb
node scripts/glb-draco.mjs assets/models/aircraft/henschel-hs-123-2/model.glb
```

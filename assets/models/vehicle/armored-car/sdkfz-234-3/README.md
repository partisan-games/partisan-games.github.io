# Sd.Kfz. 234/3

[model.glb](model.glb) je STL za štampu iz Telegram arhive Marhayta Bohush (`Sd.Kfz.234-3- Stummel (Gerät 94)`, `full assembly`). Vlasnik ga je smanjio u MeshLab-u, pa je u pymeshlab-u (quadric edge collapse, `preservenormal`, `preservetopology`, `planarquadric`, `qualitythr .5`) smanjen binarnom pretragom: 10x i 5x kvare točkove i sitne delove, 2,5x izgleda isto. [Skript](../../../../../scripts/stl-to-glb.py) je napravio GLB sa gumama i gusenicama u svojim materijalima.

Ima 11.641 trougao, materijali paint, track, tyre. Dužina 6,0 m ([izvor](https://en.wikipedia.org/wiki/Sd.Kfz._234)). Nemački osmotočkaš sa kratkim topom 7,5 cm (Stummel); upotreba na jugoslovenskom ratištu nije potvrđena. U bazenu i katalogu.

Točkovi (guma i dva diska glavčine u materijalu paint, 743 trougla po točku) su čvorovi `wheel-*` ([skript](../../../../../scripts/glb-wheels.py)) i kotrljaju se. Pravi automobil je upravljao sa svih osam točkova ([izvor](https://en.wikipedia.org/wiki/Sd.Kfz._234)), ali [wheelMotion](../../../../../core3d/actor/derived/wheelMotion.js) upravlja samo osovinama ispred nepokretnih, pa upravljaju dve prednje osovine (`steer-front-*`, `steer-middle-1-*`), kao kod Sd.Kfz. 233.

Pre izrade su 152 temena stajala na x = -99, daleko van uskog trupa, pa sažimanje i rez prstena nisu pogađali točkove; zato su svi točkovi zamenjeni istim točkom ([obrada](../../../../../docs/OBRADA-3D.md#smanjenje-trouglova)).

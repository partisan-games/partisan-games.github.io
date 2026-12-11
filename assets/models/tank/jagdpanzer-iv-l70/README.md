# Jagdpanzer IV/70

[model.glb](model.glb) je rana izvedba IV/70 (V), STL za štampu `1-100 jagdpz-iv-L70-openidler-1` iz arhive sa Telegrama. Original od 53.746 trouglova smanjen je u pymeshlab-u (quadric edge collapse, `preservenormal`, `preservetopology`, `planarquadric`, `qualitythr .5`) binarnom pretragom: 5.374 loše (uglast oklop topa), 10.000 dobro (vlasnik). Iz tog STL-a ga je [skript](../../../../scripts/stl-to-glb.py) napravio sa `10000 --part track=box:11.05,-1,-45:16,10.5,45 --part track=box:-16,-1,-45:-11.05,10.5,45 --part gun=box:-3.3,13.5,12.3:-0.7,16.1,45` (gusenice sa točkovima i top u svojim materijalima; rez je dodao 2.358 trouglova), a [skrivene strane](../../../../scripts/glb-without-hidden.py) skinule su 133.

Ima 12.229 trouglova, 71 KB sa Dracom, materijali paint, track, gun i krstovi; bez senki u uglovima, kao [kasni](../jagdpanzer-iv-l70/README.md). Visina 1,85 m ([Wikipedia](https://en.wikipedia.org/wiki/Jagdpanzer_IV)). U bazenu i katalogu; zamenio je kasnu izvedbu od 22.481 trougla (vlasnik). Blizu Jugoslavije: Mađarska 1945 (vidi [enciklopedija](../../../../pages/enciklopedija.html#tenkovi)).

Gusenice ostaju originalne, bez [trake](../../../../docs/OBRADA-3D.md#delovi-koje-igra-okreće), jer traka ne prati ovu gusenicu (vlasnik: ne mora).

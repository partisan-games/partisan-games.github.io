# SS oficir — drugo lice

Vlasnik nije prihvatio ovaj izgled i 2026-12-05 odložio je oficira u korist sledećeg lika. Ne koristiti ga kao odobren art niti povezivati sa igrama; nova lica moraju poći od konkretne fotografije, prema [trajnom pravilu arta](../../../../../docs/ART.md).

Drugo, izmišljeno lice za [postojeći model](../../../../models/character/soldier/nazi-officer/model.fbx), nacrtano 2026-12-05 u okviru AR-33: muškarac oko četrdesete, tamnosmeđa kosa, uski brkovi, bez brade, oštrije obrve i hladan izraz. Razlikuje se od izvornog sedog, starijeg lika. Uniforma, kapa, čin, odlikovanja i ostala oprema nisu menjani.

[Generisani izvornik](generated.png), stvarni prompt, reference, priprema i hashovi stoje u [metapodacima](generation.json). [Izvorna mapa glave](embedded-10.jpg) izvučena je iz postojećeg FBX-a; [drugo lice SS strelca](../../../../models/character/soldier/nazi/faces/clean-shaven.webp) korišćeno je samo kao uzor pixel art stila. Novi lik ne kopira njegov identitet.

Pre crtanja pročitana je [mapa uniformi](../../../../../docs/ART.md#mapa-uniformi), uključujući oficirski komplet iz odeljka o jednobojnoj poljskoj uniformi Waffen-SS, i pregledan [ratni snimak BK0009](../../../../../docs/references/ww2-yu/nemacke-uniforme/images/bandenkampf/waffen-ss/prinz-eugen/bk0009.jpg). Projektna evidencija ga vodi kao SS-Untersturmführera Prinz Eugena, Jugoslavija, mart 1943; to je uzor oficirske uniforme, bez tvrdnje da novi crtež predstavlja tu osobu ili da postojeći model tačno reprodukuje njegov komplet. Uniforma i oznake dolaze iz postojećih kataloških podataka; lice ne dokazuje jedinicu, čin ili godinu.

## Priprema i povezivanje

Generator je pomerio oči, nos i usta naviše u odnosu na izvorni UV raspored. [Mreža poravnanja](registration.json) vraća ih na mesta postojećeg modela: generisani atlas prvo se smanjuje na 256 × 256 najbližim susedom, zatim se svaka ćelija mreže deli na dva trougla i uzorkuje preko postojeće funkcije `interpolate` iz [pripreme Savinog arta](../../partizani/savo-pixel-art/prepare.py). Koordinate su u prostoru mape od 256 piksela; ciljna pozicija daje izvornu koordinatu, uz zaokruživanje naniže i ograničenje na 0–255. Ta funkcija ne traži SciPy; postojeći drugi alat za poravnanje u ovom Python okruženju nije mogao da se učita zbog nedostajućeg SciPy-ja, pa nije korišćen niti menjan.

Tri pravougaonika sa uzorkom oka i sitnim delovima usta kopirana su tačno iz izvornika, prema istim metapodacima. [Završna mapa](../../../../models/character/soldier/nazi-officer/faces/dark-hair-moustache.webp) je RGB lossless WebP, 256 × 256, `exact=True`, `method=6`.

U [postojećoj registraciji kataloga](../../../../../catalog/stories/characters3d.js) oba odela imaju zaseban izbor `Lik → Prvobitno/Brkovi`, preko postojećeg `soldierDress`. Izbor menja samo mapu `mat_16-2d135560.jpg`. Za kožni mantil upisana je postojeća mapa trake na rukavu i uklanjanje istog sivog sloja na desnoj ruci; na modelu je potvrđeno da su svih 12 njegovih temena vezana za desnu nadlakticu, pa je uklonjen isti deo kao u prethodnom prikazu. Oba prvobitna lica ostaju dostupna, a osnovni izgled se ne menja. Nova mapa deli se između odela; izbor oznaka feldgrau uniforme ostaje postojeći. Nova funkcija kataloga nije dodata, igre nisu menjane.

## Pregled i trošak

[Poređenje](comparison.webp) prikazuje oba lica spreda, sa strane i otpozadi na istom modelu, u Blenderu 4.5, Cycles CPU, 16 uzoraka, 600 × 600. Radi čitljivosti boje u privremenoj sceni prigušeni su metalni odsjaji; to nije promena materijala u FBX-u. Pregledač i provera animacija nisu pokretani. Codex-ova provera prikaza u katalogu i Claude-ovo povezivanje oba lika sa igrama ostaju u [pravilu o licima](../../../../../docs/ART.md#3d); samo HTTP provera nove slike i izvornog koda ne dokazuje da je korisnik video novo lice.

Model ima 9.548 trouglova i 12 nepraznih izvornih grupa materijala. Jedna zajednička mapa glave od 256 × 256 ne dodaje materijale, pozive iscrtavanja, geometriju ni promene kostura. Spajanje grupa bilo bi zaseban posao jer njihove nazive koriste postojeće uniforme, oznake i izgled kožnog mantila. SHA-256 modela poređen je sa stanjem u Gitu.

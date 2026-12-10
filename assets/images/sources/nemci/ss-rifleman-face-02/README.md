# SS strelac — drugo lice

Novo neimenovano lice za [postojeći model](../../../../models/character/soldier/nazi/model.fbx), nacrtano 2026-12-05 u okviru AR-33: obrijan muškarac, kratka pepeljastosmeđa kosa, uglaste obrve, uži obrazi i hladan izraz. Uniforma, oprema i oznake nisu precrtavane. [Poređenje](comparison.webp) prikazuje izvorno i novo lice spreda, sa strane i otpozadi, na istom modelu i pri istom svetlu.

[Generisani izvornik](generated.png), stvarni prompt, reference, SHA-256 otisci i priprema stoje u [metapodacima](generation.json). Kao UV raspored korišćena je [izvorna mapa glave](../ss-soldier-pixel-art/original-10.jpg); kao likovni uzor postojeće [drugo lice mitraljesca](../../../../models/character/soldier/german-machine-gunner/german-heavy-pixel-art/face-new-identity.webp). Novi crtež nije kopija njegovog identiteta.

Za istorijski okvir pročitana je [mapa uniformi](../../../../../docs/ART.md#mapa-uniformi), pregledan [ratni snimak Prinz Eugena u snegu](../../../../../docs/references/ww2-yu/nemacke-uniforme/images/bandenkampf/waffen-ss/prinz-eugen/bk0404.jpg) i [prikaz zimskog spoljnog sloja iz priručnika iz 1945](../../../../../docs/references/ww2-yu/nemacke-uniforme/images/us-war-department-1945-plate-03-zimska.jpg). Ovo nije dokaz tačnog šinjela ili jedinice modela: postojeći feldgrau, maskirni i zimski izgled ostaju isti. Lice je izmišljeno; pripadnost i oznake vode postojeći kataloški podaci, bez nove tvrdnje o mestu, činu ili konkretnoj osobi.

## Priprema i povezivanje

Generisani RGB atlas smanjen je na 256 × 256 najbližim susedom, uz sačuvan raspored čela, očiju, nosa, usta, ušiju i vrata. Pravougaonik `(0, 201, 65, 256)` sa starim kružnim uzorkom oka kopiran je iz izvornika, bez promene piksela. [Završna mapa](../../../../models/character/soldier/nazi/faces/clean-shaven.webp) sačuvana je kao lossless WebP, `exact=True`, `method=6`. FBX nije menjan.

Postojeća opcija `Lik` u [kataloškim podacima](../../../../../catalog/stories/characters3d.js) ima izbor `Prvobitno` i novi `Obrijan`. Novi izbor prosleđuje postojećem `soldierDress` samo mapu `mat_17-322DF360.jpg → nazi/faces/clean-shaven.webp`; isti izbor radi sa sve tri postojeće uniforme i oba izbora oznaka. Početni izgled ostaje prvobitan. Materijal očiju, odeća, šlem i ranac koriste postojeće mape.

## Provera i trošak

U Blenderu 4.5, pri rasutom svetlu bez jakih odsjaja, upoređena su oba lica iz tri ugla. Nije pokrenut pregledač niti provera animacija; vlasnikov pregled kataloga i Claude-ovo povezivanje sa igrama ostaju otvoreni u [pravilu o licima](../../../../../docs/ART.md#3d). Provereni su čitanje završne WebP slike, dimenzije, sačuvani pikseli uzorka oka i jednakost SHA-256 modela sa stanjem u Gitu.

Model ima 11.266 trouglova i 23 izvorne grupe materijala. Alternativna mapa glave ima 256 × 256 piksela, deli se između uniformi i ne dodaje materijal ni poziv za iscrtavanje. Nova geometrija i dodatne mape očiju nisu potrebne; spajanje materijala bilo bi zaseban posao zbog postojećih oznaka i izgleda.

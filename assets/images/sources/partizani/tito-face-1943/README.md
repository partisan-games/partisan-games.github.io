# Tito · portret 1943

Dodatni izbor **Lik → Maršal Tito · portret 1943** u [katalogu SS oficira](http://localhost:8080/pages/catalog.html#3d/vojnici/nemci/ss-oficir/marsalska/goloruk). Prethodno lice i podrazumevani izbor ostaju sačuvani; uniforma, kapa i oznake nisu precrtavane.

[Novi ceo atlas glave](generated.png) nacrtan je ugrađenim imagegen alatom prema tekstualnom opisu [četiri sačuvana portreta iz 1942–43](../../../../../docs/references/ww2-yu/tito/README.md#dopunski-portreti-za-zasebno-lice), sa Jajcem 1943 kao glavnim uzorom. Fotografije nisu slane generatoru. Opis naglašava šire čelo i obraze, mirnije obrve, izražen nos, stisnute usne i začešljanu kosu. Crno-beli izvori ne potvrđuju tačne nijanse kože, kose i dužice; prigušena paleta je usklađena sa postojećim artom.

[Runtime glava](../../../../models/character/soldier/nazi-officer/tito-1944/head-1943.webp) je lossless WebP, 256 × 256 px. [Stvarni prompt, UV tačke, priprema i SHA-256](generation.json) omogućavaju ponavljanje pripreme od sačuvanog izvornika. Oči, nos i zatvorena linija usana poravnati su sa stvarnim UV tačkama postojećeg modela; uši imaju zasebnu korekciju poravnanja. Nijedan piksel starog lica nije preuzet.

Pregledani su [prikaz spreda](front.png) i [poluprofil](three-quarter.png), uz provereno vraćanje prethodnog lica i iste mape odeće i oznaka. Nasleđeni geometrijski profil nosa i uska vilica ograničavaju portretnu sličnost; tekstura ne menja oblik glave. Geometrija, kostur i animacije ostaju isti, bez dodatnih trouglova ili poziva za iscrtavanje. Nova mapa zauzima 58.662 bajta i učitava se kad se izabere; nije potreban teži model za samu ovu alternativnu teksturu. Vlasnikovo prihvatanje novog lica još nije zabeleženo; testna serija nije pokretana.

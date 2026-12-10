# Panther Ausf. A — oznake

[Atlas](panther-atlas.webp) ima male nemačke krstove na dve odvojene UV površine gornjih bokova. [Izvor bez novih oznaka](markings-source.webp) i [providni sloj oznaka](markings-layer.png) čuvaju pripremu: alpha-kompozicija sloja preko izvora, pa lossless WebP, vraća atlas. Ostali pikseli ostaju isti; postojeći brojevi i oznake izvornog crteža nisu menjani ni istorijski potvrđeni.

Krst je postojeći projektni Balkenkreuz iz `scripts/glb-decals.py`, preslikan kroz stvarne UV koordinate i lokalne koordinate modela iz Blenderovog čitanja FBX-a. Položaj i parametri su u [metapodacima](markings.json). U obzir ulaze samo velike spoljne ploče, da se oznaka ne ponovi na sitnim nosačima koji dele UV prostor. Geometrija i UV koordinate nisu menjane. FBX učitava ovaj spoljni atlas preko svoje relativne putanje.

[Arhivska fotografija Panthera A](../../../../docs/references/ww2-yu/oznake-tenkova/README.md) potvrđuje nemački krst na boku u 1944. To nije dokaz upotrebe Panthera u Jugoslaviji niti identiteta jedinice: [lokalna upotreba ostaje nepotvrđena](../../../../scenes/syrmian-front/README.md#protivnički-oklop-po-bojištima). Crtež je generički nemački izgled perioda. [Licenca izvornog modela](License.txt) ostaje nepromenjena.

Model ima 4.923 trougla, jedan mesh i jedan materijal. Atlas ostaje 1032 × 1296, oko 6,8 MiB RGBA sa mip nivoima. Lossless izvoz povećava fajl jer čuva i ranije kompresovane piksele izvora; memorija teksture i broj poziva za iscrtavanje se ne menjaju. U katalogu se krst vidi na oba boka; na levom ga odozgo delimično zaklanja šina sa alatom.

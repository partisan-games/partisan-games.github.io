"""
The colours of the project's uniforms, as red, green and blue of 0 to 255, each only here: after a change, the
textures in it are made again by
  python -B scripts/prepare-german-feldgrau.py
  python -B scripts/prepare-german-field-uniforms.py
"""

# the Wehrmacht's standard feldgrau from 1935 to the end of the war, RAL 6006 Grauoliv (owner, 2026-12-03), as the
# HEX of docs/references/ww2-yu/nemacke-uniforme/istrazivanje.md: the colour of its paint, as its cloth had none
FELDGRAU = (0x40, 0x43, 0x3B)

# the grey olive of the JNA, SMB, which has no official colour: the project's own, the middle tone of the simple German
# rifleman's pixel art cloth as drawn (owner, 2026-12-03)
SMB = (0x57, 0x56, 0x44)
# its alternative, a little lighter, 0x5f5c4b, the colour of Sava's former SMB blouse

# a cold light grey white, of the partisans' winter whites, Sava's snow look (owner, 2026-12-03)
SNOW = (0xCF, 0xD1, 0xCB)

#!/usr/bin/env bash
# Skida slobodne Google fontove u zadani folder (OFL / Apache licenca).
OUT="${1:-app/src/main/assets/fonts}"
mkdir -p "$OUT"
while read -r NAME DIR FILE; do
  [ -z "$NAME" ] && continue
  ENC=$(printf '%s' "$FILE" | sed 's/\[/%5B/g; s/\]/%5D/g; s/,/%2C/g')
  ok=0
  for LIC in ofl apache ufl; do
    if curl -fsSL --retry 2 -o "$OUT/$NAME.ttf" "https://raw.githubusercontent.com/google/fonts/main/$LIC/$DIR/$ENC"; then ok=1; break; fi
  done
  [ $ok = 1 ] && echo "font $NAME ok" || { rm -f "$OUT/$NAME.ttf"; echo "font $NAME NIJE skinut"; }
done <<'LIST'
Lobster-Regular lobster Lobster-Regular.ttf
Pacifico-Regular pacifico Pacifico-Regular.ttf
Bangers-Regular bangers Bangers-Regular.ttf
Anton-Regular anton Anton-Regular.ttf
BebasNeue-Regular bebasneue BebasNeue-Regular.ttf
Righteous-Regular righteous Righteous-Regular.ttf
PermanentMarker-Regular permanentmarker PermanentMarker-Regular.ttf
GreatVibes-Regular greatvibes GreatVibes-Regular.ttf
AbrilFatface-Regular abrilfatface AbrilFatface-Regular.ttf
RussoOne-Regular russoone RussoOne-Regular.ttf
Monoton-Regular monoton Monoton-Regular.ttf
PressStart2P-Regular pressstart2p PressStart2P-Regular.ttf
Creepster-Regular creepster Creepster-Regular.ttf
Cinzel cinzel Cinzel[wght].ttf
Orbitron orbitron Orbitron[wght].ttf
Oswald oswald Oswald[wght].ttf
PlayfairDisplay playfairdisplay PlayfairDisplay[wght].ttf
KaushanScript-Regular kaushanscript KaushanScript-Regular.ttf
BlackOpsOne-Regular blackopsone BlackOpsOne-Regular.ttf
Shrikhand-Regular shrikhand Shrikhand-Regular.ttf
Amiri-Regular amiri Amiri-Regular.ttf
ArefRuqaa-Regular arefruqaa ArefRuqaa-Regular.ttf
Lalezar-Regular lalezar Lalezar-Regular.ttf
LuckiestGuy-Regular luckiestguy LuckiestGuy-Regular.ttf
LIST
ls "$OUT" | wc -l

#!/usr/bin/env bash
# Generates every app icon / splash asset from one design:
# a cream calendar page (maroon header, gold binder rings) with a saffron ॐ,
# on a saffron background. Requires ImageMagick 7 and Noto Serif Devanagari.
#
#   bash scripts/generate-icons.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/assets/images"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

FONT="${OM_FONT:-$(fc-match -f '%{file}' 'Noto Serif Devanagari:bold')}"

SAFFRON='#E8711A'
SAFFRON_DARK='#D45F0C'
CREAM='#FFF8EA'
MAROON='#5C1A1B'
GOLD='#C9962E'
BG_CREAM='#FBF6EC'

S=1024
# Page geometry, kept inside Android's adaptive-icon safe zone (66% circle).
PX1=262; PY1=292; PX2=762; PY2=782; R=56
HEADER_BOTTOM=410

# --- Foreground: calendar page + Om, transparent background -----------------
magick -size ${S}x${S} xc:none \
  -fill 'rgba(60,20,10,0.18)' -draw "roundrectangle $((PX1)),$((PY1+14)) $((PX2)),$((PY2+14)) $R,$R" \
  -blur 0x10 \
  -fill "$CREAM"  -draw "roundrectangle $PX1,$PY1 $PX2,$PY2 $R,$R" \
  -fill "$MAROON" -draw "roundrectangle $PX1,$PY1 $PX2,$((HEADER_BOTTOM+40)) $R,$R" \
  -fill "$CREAM"  -draw "rectangle $PX1,$HEADER_BOTTOM $PX2,$((HEADER_BOTTOM+48))" \
  -fill "$GOLD"   -draw "rectangle $((PX1+24)),$((HEADER_BOTTOM-8)) $((PX2-24)),$((HEADER_BOTTOM-2))" \
  -fill "$BG_CREAM" -draw "circle 382,350 382,366" -draw "circle 642,350 642,366" \
  -fill "$GOLD"   -draw "roundrectangle 370,258 394,352 12,12" -draw "roundrectangle 630,258 654,352 12,12" \
  "$TMP/page.png"

# Render the Om, trim to its real ink bounds, then centre it in the page body.
OM_H=270; BODY_CY=$(( (HEADER_BOTTOM + PY2) / 2 + 4 ))
magick -size 1400x1400 xc:none -font "$FONT" -pointsize 600 -fill "$SAFFRON" \
  -gravity center -annotate +0+0 'ॐ' -trim +repage -resize x${OM_H} "$TMP/om-glyph.png"
OM_W=$(magick identify -format '%w' "$TMP/om-glyph.png")
magick -size ${S}x${S} xc:none "$TMP/om-glyph.png" \
  -geometry +$(( (S - OM_W) / 2 ))+$(( BODY_CY - OM_H / 2 )) -composite "$TMP/om.png"

magick "$TMP/page.png" "$TMP/om.png" -composite "$TMP/foreground.png"

# --- Background: saffron with a very soft radial lift -----------------------
magick -size ${S}x${S} radial-gradient:"#F08532"-"$SAFFRON_DARK" "$TMP/background.png"

# --- Full icon (iOS / Play store): no transparency allowed ------------------
# The page is enlarged here: no adaptive-icon mask crops this one.
magick "$TMP/background.png" \( "$TMP/foreground.png" -resize 122% -gravity center -crop ${S}x${S}+0+0 +repage \) \
  -gravity center -composite -alpha off "$OUT/icon.png"

# --- Android adaptive icon layers -------------------------------------------
magick "$TMP/foreground.png" -resize 512x512 "$OUT/android-icon-foreground.png"
magick "$TMP/background.png" -resize 512x512 -alpha off "$OUT/android-icon-background.png"

# Monochrome (themed icons): page silhouette with the Om knocked out.
magick -size ${S}x${S} xc:none \
  -fill white -draw "roundrectangle $PX1,$PY1 $PX2,$PY2 $R,$R" \
  -draw "roundrectangle 370,258 394,352 12,12" -draw "roundrectangle 630,258 654,352 12,12" \
  "$TMP/mono-page.png"
magick -size ${S}x${S} xc:none -fill black \
  -draw "rectangle $((PX1+24)),$((HEADER_BOTTOM-8)) $((PX2-24)),$((HEADER_BOTTOM-2))" "$TMP/mono-line.png"
magick "$TMP/mono-page.png" "$TMP/om.png" -compose DstOut -composite \
  "$TMP/mono-line.png" -compose DstOut -composite \
  -resize 432x432 "$OUT/android-icon-monochrome.png"

# --- Splash (shown on the cream splash background) --------------------------
magick "$TMP/foreground.png" -crop 560x600+232+232 +repage -resize 400x "$OUT/splash-icon.png"

# --- Web favicon & Play Store 512 icon --------------------------------------
magick "$OUT/icon.png" -resize 48x48 "$OUT/favicon.png"
mkdir -p "$ROOT/play-store-assets"
magick "$OUT/icon.png" -resize 512x512 -alpha off "$ROOT/play-store-assets/app-icon-512x512.png"

echo "Icons written to $OUT and play-store-assets/"

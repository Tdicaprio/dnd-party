#!/bin/sh
# Build the website copy of the party app.
# usage: build-site.sh <web dir> <fb.js bundle> <config.js> <out dir>
set -e
WEB="$1"; FB="$2"; CONF="$3"; OUT="$4"
mkdir -p "$OUT"
cp -r "$WEB/img" "$OUT/"; [ -d "$WEB/cc" ] && cp -r "$WEB/cc" "$OUT/"
cp "$FB" "$OUT/fb.js"; cp "$CONF" "$OUT/config.js"
HERE=$(dirname "$0"); mkdir -p "$OUT/icons"; cp "$HERE"/icons/* "$OUT/icons/"; mv "$OUT/icons/manifest.webmanifest" "$OUT/manifest.webmanifest"
python3 - "$WEB/index.html" "$OUT/index.html" <<'PY'
import sys
s=open(sys.argv[1]).read()
a="role=\"status\"></div>\n\n<script>\n{"
assert s.count(a)==1, "main script marker not found"
s=s.replace(a,'role="status"></div>\n\n<script src="config.js"></script>\n<script src="fb.js"></script>\n<script>\n{')
import re
s=re.sub(r"<title>[^<]*</title>","<title>The Party</title>",s,count=1)
for a,b in [('<link rel="apple-touch-icon" href="img/apple-touch-icon.png">','<link rel="apple-touch-icon" href="icons/d20-180.png"><link rel="manifest" href="manifest.webmanifest">'),
 ('<link rel="icon" type="image/png" href="img/favicon.png">','<link rel="icon" type="image/png" sizes="64x64" href="icons/d20-64.png">'),
 ('<meta name="apple-mobile-web-app-title" content="Party">','<meta name="apple-mobile-web-app-title" content="The Party">')]:
    assert s.count(a)==1,a; s=s.replace(a,b)
open(sys.argv[2],"w").write(s)
PY
touch "$OUT/.nojekyll"
echo built "$OUT"

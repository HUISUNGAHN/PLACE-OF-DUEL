#!/bin/sh
cd "$(dirname "$0")"
{ cat src/head.html src/games.js src/engine.js src/lessons.js src/numchal.js src/netroom.js src/qr.js; printf '\ngo({scr:"home"});\n</script>\n</body>\n</html>\n'; } > index.html

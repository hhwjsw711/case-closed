#!/bin/sh
# film/preview.sh "shot:frames ..." [scale] [samples]
for s in $1; do blender -b film/office.blend -P film/shots.py -- ${s%%:*} film/prev ${s##*:} ${2:-45} ${3:-24} 2>&1 | grep -E "FRAME|Error|line [0-9]+, in s" ; done

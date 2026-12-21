#!/bin/sh
# encode each finished shot separately, two at a time
for s in $1; do echo $s; done | xargs -P 2 -I{} nice -n 10 python3 film/cut.py film/seg/{}.mp4 {} > /dev/null

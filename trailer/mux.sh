#!/bin/sh
# mux.sh <picture.mp4> <mix.wav> <out.mp4>: levels the mix to -14.5 LUFS and joins it to the picture
v=$(ffmpeg -i "$2" -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | awk '{printf "%.2f", -14.5-$2}')
ffmpeg -v error -y -i "$1" -i "$2" -map 0:v -map 1:a -c:v copy -af "volume=${v}dB,alimiter=limit=0.80:attack=2:release=90:level=0" -ar 48000 -c:a aac -b:a 256k -movflags +faststart -shortest "$3"
echo "$3" $(ffmpeg -i "$3" -af ebur128=peak=true -f null - 2>&1 | grep -E "I: |Peak:|LRA:" | tail -3)

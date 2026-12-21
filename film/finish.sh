#!/bin/sh
# joins the shots, lays the sound, writes both films. finish.sh <original.wav> <batman.wav>
for s in 01 02 03 04 06 07 08 09 10 11 12 12b 13 14 15 16a 16d 16b 16f 16c 17 18 None 20; do [ -f film/seg/$s.mp4 ] || { echo missing $s; exit 1; }; echo "file 'seg/$s.mp4'"; done > film/join.txt
ffmpeg -nostdin -v error -y -f concat -safe 0 -i film/join.txt -c:v libx264 -preset medium -crf 18 -maxrate 16M -bufsize 32M -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 film/picture.mp4
m() { ffmpeg -nostdin -v error -y -i film/picture.mp4 -i "$1" -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-14.5:TP=-1.5:LRA=14" -ar 48000 -c:a aac -b:a 256k -shortest -movflags +faststart "$2"; }
m "$1" trailer/case-closed-film.mp4 & m "$2" trailer/private/case-closed-film-the-batman.mp4 & wait; rm film/picture.mp4

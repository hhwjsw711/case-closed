#!/bin/sh
# Turns raw renders into 1998 prints: contrast, tone, softness, grain, vignette. usage: develop.sh <raw dir> <out dir>
mkdir -p "$2"
for f in ladder watch team pell wren aubry rennie crewe; do
  case $f in watch) T="eq=contrast=1.12:saturation=.72:gamma=1.02,colorbalance=rs=.05:bs=-.06"; B=0.3;; ladder|team) T="hue=s=0,eq=contrast=1.35:gamma=.9,colorbalance=rs=.07:gs=.02:bs=-.07"; B=0.9;; *) T="hue=s=0,eq=contrast=1.3:gamma=.95,colorbalance=rs=.08:gs=.03:bs=-.08"; B=1.1;; esac
  ffmpeg -v error -y -i "$1/$f.png" -vf "gblur=sigma=$B,$T,noise=alls=17:allf=u,gblur=sigma=.45,vignette=PI/4.6" -q:v 4 "$2/$f.jpg" </dev/null &
done; wait

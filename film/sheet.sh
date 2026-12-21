#!/bin/sh
# contact sheet: film/sheet.sh out.jpg cols files...
o=$1; c=$2; shift 2; n=$#; i=""; f=""; k=0; for x in "$@"; do i="$i -i $x"; f="$f[$k]scale=960:402[a$k];"; k=$((k+1)); done
l=$(python3 -c "print('|'.join(f'{(i%$c)*960}_{(i//$c)*402}' for i in range($n)))"); m=$(python3 -c "print(''.join(f'[a{i}]' for i in range($n)))")
ffmpeg -nostdin -v error -y $i -filter_complex "$f${m}xstack=inputs=$n:layout=$l:fill=black" -frames:v 1 $o

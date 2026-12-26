#!/bin/bash
cd "$(dirname "$0")"; mkdir -p logs deliver
VF="scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p"
COL="-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"
enc() { # name start count bitrate
  for pass in 1 2; do
    if [ $pass = 1 ]; then OUT="-f null /dev/null"; else OUT="-movflags +faststart deliver/$1.mp4"; fi
    ffmpeg -y -hide_banner -loglevel error -framerate 30 -start_number $2 -i frames/all/%06d.jpg -frames:v $3 -vf "$VF" -c:v libx264 -preset slow -b:v $4 -pass $pass -passlogfile logs/$1 $COL -an $OUT
  done
  echo "done $1 $(stat -c %s deliver/$1.mp4)"
}
enc "humanity-visuals_part1_science" 0 4633 1540k
enc "humanity-visuals_part2_sacred-texts" 4633 5280 1350k
echo ALLDONE

#!/bin/bash
# cuts the recorded sounds: rec.sh <dir with the Pixabay files> <dir with the Commons files> <out>
W=$1; C=$2; O=$3; S=$(ls $W/steam*)
ff(){ ffmpeg -v error -y "$@"; }
ff -ss 33.7 -t 3.1 -i "$S" -ac 1 -af "highpass=f=380,lowpass=f=5200,afade=t=in:d=0.12,afade=t=out:st=2.3:d=0.8" -ar 32000 -b:a 64k $O/whistle.mp3 &
ff -ss 61.6 -t 3.2 -i "$S" -ac 1 -af "highpass=f=420,lowpass=f=2600,afade=t=in:d=0.3,afade=t=out:st=2:d=1.2,volume=8dB" -ar 24000 -b:a 48k $O/whistleFar.mp3 &
ff -ss 2.2 -t 9 -i "$S" -ac 1 -af "highpass=f=90,lowpass=f=6500,afade=t=in:d=0.6,afade=t=out:st=5.5:d=3.5" -ar 32000 -b:a 56k $O/steamGo.mp3 &
ff -ss 12.2 -t 8 -i $C/fw_applause.ogg -ac 1 -af "highpass=f=260,afade=t=in:d=0.4,afade=t=out:st=5:d=3,volume=11dB" -ar 32000 -b:a 56k $O/applause.mp3 &
i=1; for a in "$C/fw_dist.ogg 2.75" "$C/fw_dist.ogg 42.75" "$C/fw_piece.ogg 23.9" "$C/fw_piece.ogg 20.4"; do set -- $a; ff -ss $2 -t 2.6 -i $1 -ac 1 -af "afade=t=in:d=0.01,afade=t=out:st=1.1:d=1.5" -ar 32000 -b:a 56k $O/boom$i.mp3 & i=$((i+1)); done
wait

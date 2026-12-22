set -eu
out="output/release/package/assets"
mkdir -p "$out"
for f in browser/sites/assets/*; do
 n=$(basename "$f")
 case "$n" in
 work.png|toutiao.png|yuezhen.svg) continue;;
 *.mp4) ffmpeg -v error -y -i "$f" -vf "scale='min(720,iw)':-2:flags=lanczos,fps=24" -c:v libx264 -preset medium -crf 26 -pix_fmt yuv420p -c:a aac -b:a 64k -map_metadata -1 -movflags +faststart "$out/$n";;
 *.webp) cwebp -quiet -q 75 -m 5 -alpha_q 90 "$f" -o "$out/$n";;
 *) cp "$f" "$out/$n";;
 esac
 if [ "$(stat -f %z "$out/$n")" -gt "$(stat -f %z "$f")" ]; then cp "$f" "$out/$n";fi
done
du -sh "$out"

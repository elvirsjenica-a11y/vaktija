#!/bin/bash
# Prava proba: ruta bez interneta na serveru, pa cijela aplikacija na emulatoru.
O=/tmp/out/proba; mkdir -p $O /tmp/rd; S=$ANDROID_HOME; P=$S/platform-tools; B=$S/cmdline-tools/latest/bin; PK=ba.dubnice.igosjenica
for u in "https://tiles.openfreemap.org/styles/liberty" "https://tiles.openfreemap.org/styles/dark" "https://tiles.openfreemap.org/styles/fiord" "https://tiles.openfreemap.org/styles/bright" "https://tiles.openfreemap.org/styles/positron" "https://photon.komoot.io/api/?limit=2&q=Novi%20Pazar" "https://routing.openstreetmap.de/routed-car/route/v1/driving/20.0,43.27;20.51,43.14?overview=false" "https://download.mapsforge.org/maps/v5/europe/" "https://download.mapsforge.org/maps/v5/" "https://overpass-api.de/api/interpreter?data=%5Bout:json%5D;node(43.27,19.99,43.28,20.01)%5Bhighway%5D;out%201;"; do echo "$(curl -sL -A IgoSjenica/1.0 -m 30 -o /tmp/x -w '%{http_code} %{size_download}' "$u") $u" >> $O/servisi.txt; case $u in *europe/) head -c 3000 /tmp/x > $O/spisak.html;; esac; done
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules; sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm
export ANDROID_AVD_HOME=$HOME/.android/avd; mkdir -p $ANDROID_AVD_HOME
yes | $B/sdkmanager --install emulator platform-tools "system-images;android-34;google_apis;x86_64" >/dev/null
echo no | $B/avdmanager create avd -n t -k "system-images;android-34;google_apis;x86_64" -d pixel_5 --force; echo "disk.dataPartition.size=6G" >> $ANDROID_AVD_HOME/t.avd/config.ini
A="$P/adb"
for G in swiftshader_indirect swangle_indirect guest; do
$S/emulator/emulator -avd t -no-window -no-audio -no-boot-anim -no-snapshot -gpu $G -memory 4096 -cores 4 >/tmp/emu_$G.log 2>&1 &
sleep 20; pgrep -f qemu >/dev/null || { echo "$G ne radi" >> $O/dijag.txt; continue; }
timeout 240 $A wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done'; sleep 15
$A install -g -r app/build/outputs/apk/debug/app-debug.apk; timeout 280 node alat/dijag.mjs "$A" $O $PK $G 2>&1 | tee -a $O/dijag.txt
$A emu kill; sleep 12; pkill -9 -f qemu; sleep 3; done; true

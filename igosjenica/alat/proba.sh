#!/bin/bash
# Prava proba: ruta bez interneta na serveru, pa cijela aplikacija na emulatoru.
O=/tmp/out/proba; mkdir -p $O /tmp/rd; S=$ANDROID_HOME; P=$S/platform-tools; B=$S/cmdline-tools/latest/bin; PK=ba.dubnice.igosjenica
for u in "https://tiles.openfreemap.org/styles/liberty" "https://tiles.openfreemap.org/styles/dark" "https://tiles.openfreemap.org/styles/fiord" "https://tiles.openfreemap.org/styles/bright" "https://tiles.openfreemap.org/styles/positron" "https://photon.komoot.io/api/?limit=2&q=Novi%20Pazar" "https://routing.openstreetmap.de/routed-car/route/v1/driving/20.0,43.27;20.51,43.14?overview=false" "https://download.mapsforge.org/maps/v5/europe/" "https://download.mapsforge.org/maps/v5/" "https://overpass-api.de/api/interpreter?data=%5Bout:json%5D;node(43.27,19.99,43.28,20.01)%5Bhighway%5D;out%201;"; do echo "$(curl -sL -A IgoSjenica/1.0 -m 30 -o /tmp/x -w '%{http_code} %{size_download}' "$u") $u" >> $O/servisi.txt; case $u in *europe/) head -c 3000 /tmp/x > $O/spisak.html;; esac; done
curl -sSL -A IgoSjenica/1.0 -m 600 -o /tmp/rd/E15_N40.rd5 https://brouter.de/brouter/segments4/E15_N40.rd5; curl -sSL -A IgoSjenica/1.0 -m 600 -o /tmp/rd/E20_N40.rd5 https://brouter.de/brouter/segments4/E20_N40.rd5; ls -la /tmp/rd >> $O/servisi.txt
mkdir -p /tmp/k /tmp/pr/p; cp app/src/main/assets/profili/* /tmp/pr/p; javac -nowarn -d /tmp/k -cp app/libs/brouter.jar app/src/main/java/btools/router/Izvoz.java
java -cp /tmp/k:app/libs/brouter.jar btools.router.Izvoz /tmp/rd /tmp/pr/p/car-vario.brf 19.9994 43.2731 20.5122 43.1367 > $O/ruta.json 2> $O/ruta.txt
java -cp /tmp/k:app/libs/brouter.jar btools.router.Izvoz /tmp/rd /tmp/pr/p/car-vario.brf 19.9994 43.2731 20.89 44.01 2>> $O/ruta.txt | tail -c 200 >> $O/ruta.txt

echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules; sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm
export ANDROID_AVD_HOME=$HOME/.android/avd; mkdir -p $ANDROID_AVD_HOME
yes | $B/sdkmanager --install emulator platform-tools "system-images;android-36;google_apis;x86_64" >/dev/null
echo no | $B/avdmanager create avd -n t -k "system-images;android-36;google_apis;x86_64" -d pixel_5 --force; echo "disk.dataPartition.size=6G" >> $ANDROID_AVD_HOME/t.avd/config.ini
$S/emulator/emulator -avd t -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -memory 4096 -cores 4 >/tmp/emu.log 2>&1 &
sleep 25; pgrep -f qemu >/dev/null || { cp /tmp/emu.log $O/emu.txt; exit 1; }
timeout 300 $P/adb wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done'
A="$P/adb"; sleep 20; $A install -g app/build/outputs/apk/debug/app-debug.apk
$A logcat -c; node alat/proba.mjs "$A" "$O" $PK 2>&1 | tee $O/proba.txt
$A logcat -d | grep -E "IgoSjenica|chromium|AndroidRuntime|FATAL" | tail -200 > $O/log.txt
$A emu kill; true

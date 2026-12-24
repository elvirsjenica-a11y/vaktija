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
yes | $B/sdkmanager --install emulator platform-tools "system-images;android-34;google_apis;x86_64" >/dev/null
echo no | $B/avdmanager create avd -n t -k "system-images;android-34;google_apis;x86_64" -d pixel_5 --force; echo "disk.dataPartition.size=6G" >> $ANDROID_AVD_HOME/t.avd/config.ini
$S/emulator/emulator -avd t -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -memory 4096 -cores 4 >/tmp/emu.log 2>&1 &
sleep 25; pgrep -f qemu >/dev/null || { cp /tmp/emu.log $O/emu.txt; exit 1; }
timeout 300 $P/adb wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done'
A="$P/adb"; sleep 20; $A install -g app/build/outputs/apk/debug/app-debug.apk
snap(){ $A exec-out screencap -p > $O/$1.png; }
tapt(){ $A shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; $A pull /sdcard/u.xml /tmp/u.xml >/dev/null 2>&1; python3 - "$1" "${2:-0}" <<'P' >/tmp/xy
import re,sys
t=open('/tmp/u.xml').read();m=[x for x in re.findall(r'<node[^>]*>',t) if re.search(sys.argv[1],x,re.I)]
if m:
    a,b,c,d=map(int,re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',m[min(int(sys.argv[2]),len(m)-1)]).groups());print((a+c)//2,(b+d)//2)
P
echo "tap $1 -> $(cat /tmp/xy)" >> $O/dodiri.txt; [ -s /tmp/xy ] && $A shell input tap $(cat /tmp/xy); }
fix(){ $A emu geo fix $1 $2 >/dev/null; }
$A logcat -c; fix 19.9994 43.2731; $A shell am start -n $PK/.Glavna; for i in 1 2 3 4 5 6 7 8; do fix 19.9994 43.2731; sleep 3; done; snap 01_pocetak
$A shell am start -a android.intent.action.VIEW -d "'geo:0,0?q=43.8914,20.3497(Cacak)'" $PK; sleep 12; snap 02_rute; fix 19.9994 43.2731; sleep 25; snap 03_jos_ruta
tapt 'Proba vo'; sleep 14; snap 04_voznja; sleep 15; snap 05_voznja; sleep 20; snap 06_voznja; tapt 'text="Prekini"|content-desc="Prekini"'; sleep 2
tapt 'Pode.avanja'; sleep 2; snap 07_podesavanja; tapt 'Karte za vo'; sleep 2; snap 08_karte; tapt 'Crna Gora'; sleep 3; tapt 'Cijeli svijet'; sleep 5; snap 09_svijet
$A shell input keyevent BACK; for i in $(seq 1 45); do sleep 10; $A shell ls -la /sdcard/Android/data/$PK/files/karte /sdcard/Android/data/$PK/files/rute > $O/offline.txt 2>&1; grep -q "dio" $O/offline.txt || { grep -q "rd5" $O/offline.txt && break; }; done; sleep 15; snap 10_skinuto
$A shell svc wifi disable; $A shell svc data disable; sleep 4; $A shell input keyevent BACK; $A shell input keyevent BACK; for i in 1 2 3; do fix 19.2636 42.4411; sleep 3; done; sleep 6; snap 11_bez_neta
$A shell am start -a android.intent.action.VIEW -d "'geo:0,0?q=42.7731,18.9447(Niksic)'" $PK; sleep 25; snap 12_ruta_bez_neta; tapt 'text="Kreni"|content-desc="Kreni"'; sleep 3; for i in 1 2 3; do fix 19.2636 42.4411; sleep 2; done; snap 13_vodi_bez_neta
$A shell dumpsys activity services $PK | head -20 > $O/servis.txt; tapt 'text="Prekini"|content-desc="Prekini"'; sleep 1; tapt 'text="Snimaj"|content-desc="Snimaj rutu"'; for i in $(seq 0 14); do fix $(python3 -c "print(19.2636+$i*.0004)") 42.4411; sleep 1; done; snap 14_snima; tapt 'Snimam rutu'; sleep 2; tapt 'Moje rute'; sleep 2; snap 15_moje_rute
$A logcat -d | grep -iE "$PK|IgoSjenica|chromium|AndroidRuntime|FATAL" | tail -300 > $O/log.txt
$A emu kill; true

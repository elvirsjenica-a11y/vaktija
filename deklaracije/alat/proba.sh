#!/bin/bash
# Proba na emulatoru: otvaranje, list, slanje, cuvanje, stampa.
O=/tmp/out/proba; mkdir -p $O; S=$ANDROID_HOME; A=$S/platform-tools/adb; B=$S/cmdline-tools/latest/bin
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules; sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm
export ANDROID_AVD_HOME=$HOME/.android/avd; mkdir -p $ANDROID_AVD_HOME
yes | $B/sdkmanager --install emulator platform-tools "system-images;android-34;default;x86_64" >/dev/null
echo no | $B/avdmanager create avd -n t -k "system-images;android-34;default;x86_64" -d pixel_5 --force
pali(){ $S/emulator/emulator -avd t -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 3072 >/tmp/emu.log 2>&1 &
timeout 200 $A wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done'; }
pali || { tail -5 /tmp/emu.log; pkill -f qemu; sleep 3; pali; } || { echo "emulator nije krenuo"; exit 1; }
sleep 15; $A install -g app/build/outputs/apk/debug/app-debug.apk; $A logcat -c
$A shell settings put secure immersive_mode_confirmations confirmed
$A shell am start -n ba.dubnice.deklaracije/.Glavna; sleep 15
snap(){ $A exec-out screencap -p > $O/$1.png; }
# koordinate za pixel_5 (1080x2340)
t(){ $A shell input tap $1 $2; sleep ${3:-3}; }
P="976 208"
snap 1; t 264 494; snap 2; t $P; t 540 2100 6; snap 3; $A shell input keyevent 4; sleep 2
t $P; snap 4; t 924 1828 7; snap 5; $A shell input keyevent 4; sleep 3
t $P; t 517 2076 5; snap 6; timeout 30 $A pull /sdcard/Download/Deklaracije $O/preuzeto
t $P; t 770 2076 12; snap 7; $A shell input keyevent 4; sleep 4
t $P; t 157 1828 4; snap 8; $A shell input keyevent 4; sleep 4; t 540 1200; t 540 1200; snap 9
$A shell am start -a android.intent.action.SEND -t text/plain -n ba.dubnice.deklaracije/.Glavna --es android.intent.extra.TEXT "'Sirnica
Sastojci: brasno, sir
Neto 500 g'"; sleep 6; snap 91
K="$A shell input keyevent 4"
for i in 1 2 3; do $K; sleep 2; done; $A shell am force-stop ba.dubnice.deklaracije; sleep 2; $A shell am start -n ba.dubnice.deklaracije/.Glavna; sleep 10
D=2208; echo "dno $D" > $O/dno.txt
t 507 218; snap w1; t 938 411; snap w2; t 284 $((D-440)) 5; snap w3; t 500 700 4; $A shell input text "Proba%sWorda"; sleep 3; snap w4; $K; sleep 2; snap w5
t 958 207; snap w6; $K; sleep 2; $K; sleep 3; t 738 218; snap r1; t 933 411 4; snap r2; t 792 $((D-840)) 6; snap r3; t 96 $((D-93)) 6; snap r4; $A shell input tap 1200 500; sleep 4; snap r5; $K; sleep 4; snap r6
$A shell am force-stop ba.dubnice.deklaracije; sleep 2; $A push $O/2.png /sdcard/Pictures/etiketa.png; $A shell am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Pictures/etiketa.png; sleep 4
ID=$($A shell content query --uri content://media/external/images/media --projection _id:_display_name | grep etiketa | sed 's/.*_id=\([0-9]*\).*/\1/' | tail -1); echo "slika $ID" >> $O/dno.txt
$A shell am start -a android.intent.action.SEND -t image/png -n ba.dubnice.deklaracije/.Glavna --grant-read-uri-permission --eu android.intent.extra.STREAM content://media/external/images/media/$ID; sleep 6; snap c1
t 540 $((D-390)) 45; snap c2; sleep 20; snap c3
$A logcat -d | grep -E "AndroidRuntime: (FATAL|java|Caused|.at )|chromium.*(CONSOLE|ERROR)" | tail -60 > $O/log.txt

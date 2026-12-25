#!/bin/bash
# Proba na emulatoru: otvaranje, list, slanje, cuvanje, stampa.
O=/tmp/out/proba; mkdir -p $O; S=$ANDROID_HOME; A=$S/platform-tools/adb; B=$S/cmdline-tools/latest/bin
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules; sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm
export ANDROID_AVD_HOME=$HOME/.android/avd; mkdir -p $ANDROID_AVD_HOME
yes | $B/sdkmanager --install emulator platform-tools "system-images;android-34;default;x86_64" >/dev/null
echo no | $B/avdmanager create avd -n t -k "system-images;android-34;default;x86_64" -d pixel_5 --force
$S/emulator/emulator -avd t -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -memory 3072 >/tmp/emu.log 2>&1 &
timeout 300 $A wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done'
sleep 15; $A install -g app/build/outputs/apk/debug/app-debug.apk; $A logcat -c
$A shell am start -n ba.dubnice.deklaracije/.Glavna; sleep 15
snap(){ $A exec-out screencap -p > $O/$1.png; }
tapt(){ $A shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; $A pull /sdcard/u.xml /tmp/u.xml >/dev/null 2>&1; python3 - "$1" <<'P' >/tmp/xy
import re,sys
m=[x for x in re.findall(r'<node[^>]*>',open('/tmp/u.xml').read()) if re.search(sys.argv[1],x)]
if m:
    a,b,c,d=map(int,re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',m[-1]).groups());print((a+c)//2,(b+d)//2)
P
echo "tap $1 -> $(cat /tmp/xy)"; [ -s /tmp/xy ] && $A shell input tap $(cat /tmp/xy); sleep 3; }
snap 1; tapt 'text="Pita sa'; sleep 2; snap 2; tapt 'text="Pošalji'; tapt 'text="Poređaj na list'; sleep 4; snap 3
tapt 'text="Pošalji"'; snap 4; tapt 'text="Ostalo'; sleep 5; snap 5; $A shell input keyevent 4; sleep 2
tapt 'text="Pošalji"'; tapt 'text="Sačuvaj fajl'; sleep 5; snap 6; $A pull /sdcard/Download/Deklaracije $O/preuzeto
tapt 'text="Pošalji"'; tapt 'text="Štampaj'; sleep 8; snap 7; $A shell input keyevent 4; sleep 3
tapt 'text="Pošalji"'; tapt 'text="WhatsApp'; sleep 4; snap 8
$A logcat -d | grep -iE "chromium|AndroidRuntime|deklaracije" | tail -80 > $O/log.txt

#!/bin/bash
# Instalira APK na emulator, doda nekoliko vidzeta i snimi ekran.
O=/tmp/out/proba; mkdir -p $O; S=$ANDROID_HOME; P=$S/platform-tools; B=$S/cmdline-tools/latest/bin
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules; sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm
export ANDROID_AVD_HOME=$HOME/.android/avd; mkdir -p $ANDROID_AVD_HOME; df -h / | tail -1
yes | $B/sdkmanager --install emulator platform-tools "system-images;android-34;default;x86_64" >/dev/null
echo no | $B/avdmanager create avd -n t -k "system-images;android-34;default;x86_64" -d pixel_5 --force
$S/emulator/emulator -avd t -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -memory 3072 >/tmp/emu.log 2>&1 &
sleep 25; cat /tmp/emu.log; $P/adb devices; pgrep -f qemu >/dev/null || { cp /tmp/emu.log $O/emu.txt; exit 1; }
timeout 300 $P/adb wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done'
A="$P/adb"; sleep 15
$A install -g app/build/outputs/apk/debug/app-debug.apk
snap(){ $A exec-out screencap -p > $O/$1.png; }
tapt(){ $A shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; $A pull /sdcard/u.xml /tmp/u.xml >/dev/null 2>&1; python3 - "$1" "${2:-0}" <<'P' >/tmp/xy
import re,sys
t=open('/tmp/u.xml').read();m=[x for x in re.findall(r'<node[^>]*>',t) if re.search(sys.argv[1],x,re.I)]
if m:
    a,b,c,d=map(int,re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',m[min(int(sys.argv[2]),len(m)-1)]).groups());print((a+c)//2,(b+d)//2)
P
echo "tap $1 -> $(cat /tmp/xy)"; [ -s /tmp/xy ] && $A shell input tap $(cat /tmp/xy); }
$A logcat -c
$A shell am start -n ba.dubnice.satovi/.Glavna; sleep 6; snap 1_analogni
tapt 'text="Dodaj na ekran"' 0; sleep 4; snap 2_dijalog; tapt 'text="Add to home screen"|text="Add automatically"'; sleep 3
tapt 'text="Dodaj na ekran"' 1; sleep 3; tapt 'text="Add to home screen"|text="Add automatically"'; sleep 3
tapt 'text="Digitalni \(50\)"'; sleep 4; snap 3_digitalni
for n in 0 1 2; do tapt 'text="Dodaj na ekran"' $n; sleep 3; tapt 'text="Add to home screen"|text="Add automatically"'; sleep 3; done
$A shell input keyevent HOME; sleep 4; snap 4_ekran; sleep 3; snap 5_ekran
$A shell input swipe 900 1200 150 1200 200; sleep 3; snap 6_ekran2
$A shell dumpsys activity services ba.dubnice.satovi | head -30 > $O/servis.txt
$A shell am kill ba.dubnice.satovi
$A shell am stopservice ba.dubnice.satovi/.Otkucaj; sleep 1
PID=$($A shell pidof ba.dubnice.satovi); echo "pid $PID"
$A shell dumpsys appwidget | grep -c "ba.dubnice.satovi" > $O/broj.txt
$A shell input keyevent HOME; $A shell input swipe 150 1200 900 1200 200; sleep 2
$A root; sleep 3; $A shell 'kill -9 $(pidof ba.dubnice.satovi)'; sleep 6; snap 7_poslije_gasenja
$A logcat -d | grep -iE "satovi|AndroidRuntime|RemoteViews" | tail -150 > $O/log.txt
$A emu kill; true

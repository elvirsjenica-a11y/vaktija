#!/bin/bash
# Instalira APK na emulator, otvori suru i klikne na rijec.
O=/tmp/out/proba; mkdir -p $O; S=$ANDROID_HOME; A=$S/platform-tools/adb; B=$S/cmdline-tools/latest/bin
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules; sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm
export ANDROID_AVD_HOME=$HOME/.android/avd; mkdir -p $ANDROID_AVD_HOME
yes | $B/sdkmanager --install emulator platform-tools "system-images;android-34;default;x86_64" >/dev/null
echo no | $B/avdmanager create avd -n t -k "system-images;android-34;default;x86_64" -d pixel_5 --force
$S/emulator/emulator -avd t -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -memory 3072 >/tmp/emu.log 2>&1 &
timeout 300 $A wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done'
sleep 15; $A install -g app/build/outputs/apk/debug/app-debug.apk; $A logcat -c
$A shell am start -n ba.dubnice.sufara/.Glavna; sleep 15
snap(){ $A exec-out screencap -p > $O/$1.png; }
tapt(){ $A shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; $A pull /sdcard/u.xml /tmp/u.xml >/dev/null 2>&1; python3 - "$1" <<'P' >/tmp/xy
import re,sys
m=[x for x in re.findall(r'<node[^>]*>',open('/tmp/u.xml').read()) if re.search(sys.argv[1],x)]
if m:
    a,b,c,d=map(int,re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',m[-1]).groups());print((a+c)//2,(b+d)//2)
P
echo "tap $1 -> $(cat /tmp/xy)"; [ -s /tmp/xy ] && $A shell input tap $(cat /tmp/xy); sleep 3; }
snap 1; $A shell input tap 540 455; sleep 3; snap 2; $A shell input tap 400 780; sleep 3; snap 3; $A shell input tap 830 860; sleep 3; snap 4
$A shell dumpsys media.audio_flinger | grep -iE "frames written|Standby" | head -4 > $O/zvuk.txt
$A shell input keyevent 4; sleep 2; snap 5
$A logcat -d | grep -iE "chromium|AndroidRuntime|sufara" | tail -80 > $O/log.txt

#!/bin/bash
# Proba na emulatoru: postavke, dodavanje, pozadina, zvuk (log), rusenja
O=/tmp/out/proba; mkdir -p $O; S=$ANDROID_HOME; P=$S/platform-tools; B=$S/cmdline-tools/latest/bin
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules; sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm
export ANDROID_AVD_HOME=$HOME/.android/avd; mkdir -p $ANDROID_AVD_HOME
yes | $B/sdkmanager --install emulator platform-tools "system-images;android-34;default;x86_64" >/dev/null
echo no | $B/avdmanager create avd -n t -k "system-images;android-34;default;x86_64" -d pixel_5 --force
$S/emulator/emulator -avd t -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -memory 3072 >/tmp/emu.log 2>&1 &
sleep 25; timeout 300 $P/adb wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done'
A="$P/adb"; sleep 15; $A install -g app/build/outputs/apk/debug/app-debug.apk
snap(){ $A exec-out screencap -p > $O/$1.png; }
tapt(){ $A shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; $A pull /sdcard/u.xml /tmp/u.xml >/dev/null 2>&1; python3 - "$1" "${2:-0}" <<'P' >/tmp/xy
import re,sys
t=open('/tmp/u.xml').read();m=[x for x in re.findall(r'<node[^>]*>',t) if re.search(sys.argv[1],x,re.I)]
if m:
    a,b,c,d=map(int,re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',m[min(int(sys.argv[2]),len(m)-1)]).groups());print((a+c)//2,(b+d)//2)
P
echo "tap $1 -> $(cat /tmp/xy)" | tee -a $O/tap.txt; [ -s /tmp/xy ] && $A shell input tap $(cat /tmp/xy); }
$A shell settings put secure immersive_mode_confirmations confirmed; $A logcat -c; $A shell am start -n com.elvir.morskedubine/.Glavna; sleep 9; snap 01_ribe
tapt 'text="＋ Iz aplikacije"'; sleep 4; snap 02_katalog; tapt 'content-desc="Skalar"'; tapt 'content-desc="Diskus"'; sleep 1; tapt 'text="GOTOVO"|text="Gotovo"'; sleep 2
tapt 'content-desc="opcije"' 0; sleep 2; snap 03_opcije; tapt 'text="GOTOVO"|text="Gotovo"'; sleep 1
for k in Meduze Kružići Sanduk; do tapt "text=\"[^\"]*$k\""; sleep 2; snap "04_$k"; done
tapt 'text="Otvori sanduk sada"'; sleep 3; tapt 'text="[^"]*Sat"'; sleep 2; snap 05_sat; tapt 'content-desc="Zlatni"'; sleep 2; snap 06_sat_zlatni
$A shell input swipe 900 1221 200 1221 200; sleep 1; tapt 'text="[^"]*Pozadina"'; sleep 2; tapt 'content-desc="Tirkizna"'; sleep 2; snap 07_voda; tapt 'text="[^"]*Dno"'; sleep 2; tapt 'content-desc="Pijesak"'; sleep 2; snap 08_dno
$A shell input swipe 900 1221 100 1221 200; sleep 1; tapt 'text="[^"]*Kit"'; sleep 1; tapt 'text="Pusti kita sada"'; sleep 8; snap 09_kit; tapt 'text="[^"]*Zvuk"'; sleep 2; snap 10_zvuk; tapt 'text="[^"]*Ostalo"'; sleep 2; snap 11_ostalo
tapt 'Cijeli ekran'; sleep 3; snap 12_cijeli; $A shell input tap 500 900; sleep 1; snap 13_dodir; $A shell input keyevent BACK; sleep 1
python3 -c "
from PIL import Image,ImageDraw
i=Image.new('RGB',(900,600),'white');d=ImageDraw.Draw(i);d.ellipse((200,180,650,420),fill='#e0409a');d.polygon([(220,300),(90,180),(90,420)],fill='#e0409a');d.ellipse((560,250,600,290),fill='black');i.save('/tmp/moja.png')"
$A push /tmp/moja.png /sdcard/Download/moja.png; $A shell am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Download/moja.png >/dev/null; $A shell input swipe 200 1221 1000 1221 100; $A shell input swipe 200 1221 1000 1221 100; $A shell input swipe 200 1221 1000 1221 100; sleep 1; tapt 'text="[^"]*Ribe"'; sleep 1; tapt 'text="[^"]*Iz telefona"'; sleep 4; snap 14_birac; tapt 'text="moja.png"|content-desc="[^"]*moja'; sleep 4; snap 15_kako; tapt 'Izreži'; sleep 3; $A shell input swipe 500 2000 500 600 200; $A shell input swipe 500 2000 500 600 200; sleep 5; snap 16_moja
$A shell cmd wallpaper 2>/dev/null; tapt 'Postavi kao pozadinu'; sleep 7; snap 17_pregled; $A pull /sdcard/u.xml $O/u0.xml; $A shell uiautomator dump /sdcard/u.xml; $A pull /sdcard/u.xml $O/u1.xml; tapt 'text="Set wallpaper"|content-desc="Set wallpaper"|resource-id="[^"]*set_wallpaper|text="Apply"'; sleep 3; snap 18_gdje; tapt 'Home screen and lock|Home and lock|text="Home screen"' 0; sleep 4; $A shell input keyevent HOME; sleep 6; snap 19_pocetni; $A shell input tap 500 700; sleep 1; snap 20_dodir; sleep 8; snap 21_pocetni
$A shell dumpsys wallpaper | head -40 > $O/wall.txt; $A shell dumpsys media.audio_flinger | grep -iE "morske|Active|SoundPool" | head >> $O/wall.txt; $A shell dumpsys meminfo com.elvir.morskedubine | grep -E "TOTAL|Graphics" >> $O/wall.txt; $A shell top -n 1 -b | head -12 >> $O/wall.txt
$A shell input keyevent POWER; sleep 2; $A shell input keyevent POWER; sleep 1; $A shell input keyevent 82; sleep 4; snap 22_poslije_gasenja
$A logcat -d | grep -iE "morske|AndroidRuntime|SoundPool|FATAL" | tail -200 > $O/log.txt; $A emu kill; true

#!/bin/bash
# Proba na emulatoru: prvo pokretanje, ekrani, i da li se ezan oglasi u pravo vrijeme.
O=/tmp/out/proba; mkdir -p $O; S=$ANDROID_HOME; B=$S/cmdline-tools/latest/bin; A=$S/platform-tools/adb; K=ba.dubnice.vaktijasandzak
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules; sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm
export ANDROID_AVD_HOME=$HOME/.android/avd; mkdir -p $ANDROID_AVD_HOME
yes | $B/sdkmanager --install emulator platform-tools "system-images;android-34;default;x86_64" >/dev/null
echo no | $B/avdmanager create avd -n t -k "system-images;android-34;default;x86_64" -d pixel_5 --force
$S/emulator/emulator -avd t -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -memory 3072 >/tmp/emu.log 2>&1 &
sleep 25; pgrep -f qemu >/dev/null || { cp /tmp/emu.log $O/emu.txt; exit 1; }
timeout 300 $A wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done'; sleep 15
$A install -g app/build/outputs/apk/debug/app-debug.apk
snap(){ $A exec-out screencap -p > $O/$1.png; }
tapt(){ $A shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; $A pull /sdcard/u.xml /tmp/u.xml >/dev/null 2>&1; python3 - "$1" <<'P' >/tmp/xy
import re,sys
m=[x for x in re.findall(r'<node[^>]*>',open('/tmp/u.xml').read()) if ('text="%s"'%sys.argv[1]).lower() in x.lower()]
if m:
    a,b,c,d=map(int,re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',m[0]).groups());print((a+c)//2,(b+d)//2)
P
echo "tap $1 -> $(cat /tmp/xy)" | tee -a $O/tap.txt; [ -s /tmp/xy ] && $A shell input tap $(cat /tmp/xy); sleep 2; }
$A root; sleep 3; $A shell settings put global auto_time 0; $A shell setprop persist.sys.timezone Europe/Belgrade
$A shell date 122715302026.00; $A logcat -c
$A shell am start -n $K/.Glavna; sleep 5; snap 1_dobrodosli
tapt Naprijed; snap 2_grad; tapt Sjenica; tapt Žuta; tapt "Slika 3"; sleep 1; snap 3_glavni
tapt Meni; snap 4_meni; tapt "Podešavanja"; snap 5_podesavanja; tapt "Zvuk opomene"; tapt Ton; tapt "Preslušaj"; sleep 1; snap 6_zvuk
$A shell dumpsys media.player | grep -iE "alarm|mid|state" | head > $O/ton.txt
tapt Nazad
tapt Meni; tapt "Podešavanja"; tapt "Vrijeme opomene"; snap 7_opomena; $A shell input text 5; tapt "Sačuvaj"
tapt Meni; tapt "Dijelovi noći"; snap 8_noc; tapt "U redu"
tapt Meni; tapt Info; snap 9_info; tapt "U redu"
tapd(){ $A shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; $A pull /sdcard/u.xml /tmp/u.xml >/dev/null 2>&1; python3 - "$1" <<'P' >/tmp/xy
import re,sys
m=[x for x in re.findall(r'<node[^>]*>',open('/tmp/u.xml').read()) if 'content-desc="%s"'%sys.argv[1] in x]
if m:
    a,b,c,d=map(int,re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',m[0]).groups());print((a+c)//2,(b+d)//2)
P
echo "opis $1 -> $(cat /tmp/xy)" >> $O/tap.txt; [ -s /tmp/xy ] && $A shell input tap $(cat /tmp/xy); sleep 2; }
$A shell input tap 300 1050; sleep 2; snap 14_a_font; tapd "Caladea (kao Cambria)"; tapt "Svi"; tapd "Arimo (kao Arial)"; $A shell input swipe 540 1900 540 1500 300; sleep 2; snap 14_b_font
tapt "3D"; snap 14_c_stil; tapd "Prelaz 7"; tapt "Brojevi"; tapt "Boja"; tapd "boja 6"; snap 14_d_boja
tapt "Pozadina"; tapd "boja 7"; snap 14_e_poz; tapt "Oblik"; tapd "oblik 2"; snap 14_f_oblik; tapt "Gotovo"; sleep 1; snap 14_g_gotovo
$A shell input tap 300 600; sleep 2; snap 14_h_ekran; tapt "Vrati početno"; tapt "Gotovo"; $A shell input tap 1000 1718; sleep 2; snap 15_zupcanik; tapt "+ 1"; tapt "+ 1"; tapt "Sačuvaj"; snap 16_poslije_korekcije
$A shell input tap 1000 1718; sleep 2; tapt "− 1"; tapt "− 1"; tapt "Sačuvaj"
$A shell input tap 1000 1150; sleep 2; snap 17_sabah; tapt 47; $A shell input text 15; tapt "Ezan / zvuk kad nastupi"; $A shell input keyevent BACK; sleep 1; tapt "Sačuvaj"; snap 18_poslije_sabaha
U=$($A shell stat -c %U /data/data/$K); for n in 1 2; do $A shell am force-stop $K; $A push alat/stil$n.xml /data/data/$K/shared_prefs/stil.xml; $A shell chown $U:$U /data/data/$K/shared_prefs/stil.xml; $A shell restorecon -R /data/data/$K/shared_prefs; $A shell am start -n $K/.Glavna; sleep 6; snap 60_izlozba$n; done; $A shell am force-stop $K; $A shell rm /data/data/$K/shared_prefs/stil.xml; $A shell am start -n $K/.Glavna; sleep 5
$A shell settings put system accelerometer_rotation 0; $A shell settings put system user_rotation 1; sleep 3; snap 10_polozeno
$A shell settings put system user_rotation 0; sleep 2
$A shell input keyevent HOME
# aksam Sjenica 27.12. = 16:14, opomena 5 min prije = 16:09
$A shell date 122716082026.40; sleep 5
$A shell dumpsys alarm | grep -B2 -A6 "tag=.*$K" | head -40 > $O/alarm.txt
sleep 22; snap 11_opomena_stigla
$A shell date 122716132026.45; sleep 25; $A shell cmd statusbar expand-notifications; sleep 2; snap 12_aksam
$A shell dumpsys activity services $K | grep -E "ServiceRecord|isForeground" > $O/servis.txt
tapt Zaustavi; sleep 2; echo "poslije zaustavi:" >> $O/servis.txt; $A shell dumpsys activity services $K | grep -E "ServiceRecord" >> $O/servis.txt
$A shell cmd statusbar collapse; $A shell am start -n $K/.Glavna; sleep 3; snap 13_poslije
$A shell cat /data/data/$K/shared_prefs/vaktija.xml > $O/postavke.txt; $A shell date 122806142026.40; sleep 30; $A shell cmd statusbar expand-notifications; sleep 2; snap 19_sabah_ezan; $A shell cmd statusbar collapse
$A logcat -d | grep -E "Vaktija |FATAL|MediaPlayer|ForegroundService|at ba.dubnice" | tail -60 > $O/log.txt
$A emu kill; true

#!/bin/bash
# Pokrene aplikaciju na emulatoru, otvori notifikaciju i snimi ekran.
O=/tmp/o/proba; mkdir -p $O; S=$ANDROID_HOME; A=$S/platform-tools/adb; B=$S/cmdline-tools/latest/bin; I=com.vaktija.v14; N=com.vaktija.app
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules; sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm
export ANDROID_AVD_HOME=$HOME/.android/avd; mkdir -p $ANDROID_AVD_HOME
yes | $B/sdkmanager --install emulator platform-tools "system-images;android-34;default;x86_64" >/dev/null
echo no | $B/avdmanager create avd -n t -k "system-images;android-34;default;x86_64" -d pixel_5 --force
$S/emulator/emulator -avd t -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -memory 3072 >/tmp/emu.log 2>&1 &
timeout 300 $A wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done'
sleep 12; $A root; sleep 3
$A shell setprop persist.sys.timezone Europe/Belgrade; $A shell cmd uimode night no
snap(){ $A exec-out screencap -p > $O/$1.png; }
$A install app/build/outputs/apk/debug/app-debug.apk
$A shell am start -n $I/$N.MainActivity; sleep 12; snap 1_dozvola
$A shell pm grant $I android.permission.POST_NOTIFICATIONS
P=/data/data/$I/shared_prefs
$A shell "sed -i 's/&quot;notify&quot;:false/\&quot;notify\&quot;:true/' $P/vakat.xml; head -c 900 $P/vakat.xml" > $O/vakat.txt
jos(){ # $1 = sadržaj nt.xml, $2 = naziv
  $A shell am force-stop $I; $A shell "echo '<map>$1</map>' > $P/nt.xml; chmod 666 $P/nt.xml"
  $A shell am broadcast -f 0x20 -a android.intent.action.TIME_SET -n $I/$N.Tick; sleep 3
  $A shell cmd statusbar expand-notifications; sleep 3; snap $2
  $A shell uiautomator dump /sdcard/u.xml >/dev/null; $A pull /sdcard/u.xml $O/$2.xml >/dev/null; $A shell cmd statusbar collapse; sleep 1; }
tap(){ $A shell uiautomator dump /sdcard/u.xml >/dev/null; $A pull /sdcard/u.xml /tmp/u.xml >/dev/null
  set -- $(python3 - "$1" <<'P'
import re,sys
for m in re.finditer(r'<node[^>]*>',open('/tmp/u.xml',encoding='utf-8').read()):
    if sys.argv[1] in m.group(0):
        b=list(map(int,re.findall(r'\d+',re.search(r'bounds="([^"]*)"',m.group(0)).group(1))));print((b[0]+b[2])//2,(b[1]+b[3])//2);break
P
); echo "tap $*"; [ -n "$2" ] && $A shell input tap $1 $2; sleep 2; }
$A shell am start -n $I/$N.MainActivity; sleep 8
tap 'text="⋮"'; snap 1a_meni; tap 'Ram oko ekrana'; snap 1b_ramovi; tap '4. Krivudava loza'; snap 1c_ram; tap '100 3D'; tap 'Izdignut'; snap 1d_3d; tap 'Zatvori'; sleep 1; snap 1e_ram
$A shell input tap 14 1500; sleep 2; snap 1f_dodir
jos '' 2_osnovno
jos '<int name="hdp" value="350"/><int name="size" value="140"/><int name="sir" value="200"/><int name="rub" value="4"/><int name="fx" value="2"/><int name="bgcol" value="-16764109"/><int name="txcol" value="-10432"/>' 3_najvece
jos '<int name="hdp" value="350"/><int name="kuran" value="0"/><int name="odb" value="0"/>' 4_bez_reda
jos '<int name="txcyc" value="1"/><int name="bgcyc" value="1"/><int name="fx" value="2"/>' 5_boje
jos '<int name="full" value="0"/><int name="bgcol" value="-12852"/>' 6_manja
jos '<int name="full" value="0"/><int name="bgcyc" value="1"/><int name="txcol" value="-15719892"/>' 6a_manja_boje
jos '' 6b_osnovno
$A shell input keyevent 26; sleep 2; $A shell input keyevent 26; sleep 3; snap 6c_zakljucan; $A shell input keyevent 82; $A shell wm dismiss-keyguard; sleep 2
$A shell am force-stop $I
$A shell am start -n $I/$N.NotifPostavke; sleep 4; snap 7_postavke
$A shell input swipe 500 1900 500 1200 400; sleep 2; snap 8_postavke
$A logcat -d | grep -iE "AndroidRuntime|RemoteViews|vaktija|E Notif" | tail -120 > $O/log.txt
$A emu kill; true

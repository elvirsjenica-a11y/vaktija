#!/bin/sh
set -eu
BT=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)
JAR=$(ls -d "$ANDROID_HOME"/platforms/android-34* | head -1)/android.jar
rm -rf work out && mkdir -p work/classes work/dex out
"$BT/aapt2" compile --dir res -o work/res.zip
"$BT/aapt2" link -o work/base.apk -I "$JAR" --manifest AndroidManifest.xml work/res.zip
javac -encoding utf-8 -source 8 -target 8 -classpath "$JAR" -d work/classes $(find src -name '*.java')
"$BT/d8" --min-api 24 --lib "$JAR" --output work/dex $(find work/classes -name '*.class')
cp work/base.apk out/stub.apk
(cd work/dex && zip -q ../../out/stub.apk classes*.dex)

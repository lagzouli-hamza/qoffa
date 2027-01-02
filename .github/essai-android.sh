#!/usr/bin/env bash
# Installe l'APK, l'ouvre avec puis sans réseau, et vérifie que le menu est affiché.
set -euo pipefail
mkdir -p captures

ouvrir() {
  adb shell am start -W -n ma.qoffa.app/.MainActivity
}

menu_visible() {
  for _ in $(seq 1 20); do
    adb shell uiautomator dump /sdcard/ecran.xml > /dev/null 2>&1 || true
    if adb shell cat /sdcard/ecran.xml | grep -q "Lyoum"; then
      sleep 2
      adb exec-out screencap -p > "captures/$1.png"
      return
    fi
    sleep 3
  done
  adb exec-out screencap -p > "captures/$1-echec.png"
  adb logcat -d | grep -iE "capacitor|chromium|AndroidRuntime" | tail -60
  exit 1
}

adb install qoffa.apk
ouvrir
menu_visible avec-reseau

adb shell input keyevent KEYCODE_BACK
sleep 2
if adb shell dumpsys activity activities | grep -q "topResumedActivity.*ma.qoffa.app"; then
  echo "Le bouton retour ne quitte pas l'application"
  exit 1
fi

adb shell am force-stop ma.qoffa.app
adb shell cmd connectivity airplane-mode enable
sleep 3
ouvrir
menu_visible sans-reseau

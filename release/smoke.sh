#!/bin/sh
# Install the APK on a running emulator, start it, fail on a crash or a blank page. From apcanario/toolkit release/.
#   sh scripts/release/smoke.sh <apk> <app id>
set -eu
APK=$1
APP=$2
OUT=${OUT:-smoke-out}
mkdir -p "$OUT"
HERE=$(dirname "$0")

adb uninstall "$APP" > /dev/null 2>&1 || true   # an old service worker or its cache must not show the last page
adb install "$APK"
# A dialog of the emulator ("Pixel Launcher isn't responding") covers the app and hides a blank page. A crash of the
# app is still in the log.
adb shell settings put global hide_error_dialogs 1
adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS > /dev/null 2>&1 || true
adb logcat -c
ACTIVITY=$(adb shell cmd package resolve-activity --brief "$APP" | tr -d '\r' | tail -1)
adb shell am start -W -n "$ACTIVITY"
sleep "${SMOKE_WAIT:-25}"
adb logcat -d > "$OUT/logcat.txt"
adb exec-out screencap -p > "$OUT/screen.png"

bad=0
if ! adb shell pidof "$APP" > /dev/null; then echo "smoke: $APP does not run"; bad=1; fi
if grep -A3 "FATAL EXCEPTION" "$OUT/logcat.txt" | grep -q "Process: $APP"; then echo "smoke: $APP crashed"; bad=1; fi
if grep -E "Capacitor/Console.*(Uncaught|Unable to load)|Unable to open asset URL" "$OUT/logcat.txt"; then
  echo "smoke: the page has an error"; bad=1
fi
if ! python3 "$HERE/release.py" screen "$OUT/screen.png"; then echo "smoke: the page is blank"; bad=1; fi
if [ "$bad" = 1 ]; then grep -E "AndroidRuntime|Capacitor" "$OUT/logcat.txt" | tail -40; exit 1; fi
echo "smoke: OK ($APP starts and shows a page)"

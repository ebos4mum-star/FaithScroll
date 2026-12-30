#!/usr/bin/env bash
# Local FaithScroll builds on a Mac, with no EAS project, Expo account or paid build service.
#   scripts/mac-build.sh check                  what is installed
#   APPLE_TEAM_ID=XXXXXXXXXX scripts/mac-build.sh ios       archive + upload to TestFlight (App Store Connect)
#   scripts/mac-build.sh ios-archive-only       archive and export an .ipa, no upload
#   scripts/mac-build.sh android                local Gradle release build (APK + AAB)
# It only touches this repository's generated ios/ and android/ folders (both git-ignored). It never edits any other app's settings.
set -euo pipefail
cd "$(dirname "$0")/.."
cmd="${1:-check}"
need() { command -v "$1" >/dev/null 2>&1 || { echo "MISSING: $1 ($2)"; return 1; }; echo "ok: $1"; }

check() {
  local bad=0
  need node "install Node 20+ from nodejs.org" || bad=1
  need npm "comes with Node" || bad=1
  need git "xcode-select --install" || bad=1
  if [[ "$(uname)" == "Darwin" ]]; then
    need xcodebuild "install Xcode from the App Store, open it once, accept the licence" || bad=1
    need pod "sudo gem install cocoapods  (or: brew install cocoapods)" || bad=1
    xcodebuild -version 2>/dev/null | head -1 || true
    security find-identity -v -p codesigning 2>/dev/null | grep -E "Apple Distribution|Apple Development" | sed 's/^ *[0-9]*) [A-F0-9]* /signing identity: /' | head -5 || true
  fi
  need java "brew install --cask temurin@17  (only for Android)" || true
  [[ -n "${ANDROID_HOME:-}" ]] && echo "ok: ANDROID_HOME=$ANDROID_HOME" || echo "note: ANDROID_HOME not set (only for Android; Android Studio installs the SDK)"
  return $bad
}

prebuild() { # $1 = ios|android
  [[ -d node_modules ]] || npm ci
  CI=1 npx expo prebuild --platform "$1" --no-install
}

ios() {
  [[ "$(uname)" == "Darwin" ]] || { echo "iOS builds need macOS + Xcode"; exit 1; }
  : "${APPLE_TEAM_ID:?Set APPLE_TEAM_ID to the 10-character Team ID of the FlexApp Software Inc. organization (developer.apple.com > Membership details)}"
  prebuild ios
  (cd ios && pod install)
  local ws; ws="$(ls -d ios/*.xcworkspace | head -1)"; local scheme; scheme="$(basename "$ws" .xcworkspace)"
  mkdir -p build
  # Release configuration: JavaScript is bundled into the app, __DEV__ is false, so only the production catalog and no sample content.
  xcodebuild -workspace "$ws" -scheme "$scheme" -configuration Release -destination 'generic/platform=iOS' \
    -archivePath build/FaithScroll.xcarchive DEVELOPMENT_TEAM="$APPLE_TEAM_ID" CODE_SIGN_STYLE=Automatic \
    -allowProvisioningUpdates archive
  local dest="upload"; [[ "$cmd" == "ios-archive-only" ]] && dest="export"
  cat > build/ExportOptions.plist <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>method</key><string>app-store-connect</string>
  <key>teamID</key><string>$APPLE_TEAM_ID</string>
  <key>destination</key><string>$dest</string>
  <key>signingStyle</key><string>automatic</string>
</dict></plist>
PLIST
  xcodebuild -exportArchive -archivePath build/FaithScroll.xcarchive -exportOptionsPlist build/ExportOptions.plist -exportPath build/ipa -allowProvisioningUpdates
  echo "Done. $( [[ $dest == upload ]] && echo 'Uploaded to App Store Connect; it appears under TestFlight after Apple finishes processing (usually 5-30 minutes).' || echo 'IPA is in build/ipa.')"
}

android() {
  prebuild android
  (cd android && ./gradlew assembleRelease bundleRelease)
  echo "APK: android/app/build/outputs/apk/release/app-release.apk"
  echo "AAB: android/app/build/outputs/bundle/release/app-release.aab"
  echo "Note: Expo's default release signing uses a debug key. That is fine for installing on your own phone; create an upload key before any Play Store use."
}

case "$cmd" in
  check) check ;;
  ios|ios-archive-only) ios ;;
  android) android ;;
  *) echo "usage: $0 check|ios|ios-archive-only|android"; exit 2 ;;
esac

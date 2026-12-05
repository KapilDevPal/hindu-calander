# Build the signed Android App Bundle (.aab) yourself

The release build is signed with the **same upload key as India Space Hub and Hanuman Chalisa**: keystore `veerexa-school-release.keystore`, alias `veerexa-school`.

| | |
|---|---|
| Play package name (`applicationId`) | `new.hindu.calendar` |
| Internal code namespace | `newhindu.calendar` (see note below) |
| Output | `android/app/build/outputs/bundle/release/app-release.aab` |

## One-time setup (already done on this machine)

`keystore.properties` in the project root holds the key location and passwords. It is git-ignored, so **never commit it**.

```properties
storeFile=/media/kapil-dev-pal/7a280d65-6fba-42c4-8b08-ad8764f0ddaf1/school/secrect/india-space-hub/android/app/veerexa-school-release.keystore
storePassword=********
keyAlias=veerexa-school
keyPassword=********
```

On a new machine, copy the keystore there, then create this file with the same values India Space Hub uses (`india-space-hub/android/keystore.properties`).

`plugins/withReleaseSigning.js` wires this file into Gradle every time `android/` is regenerated, so you never edit `build.gradle` by hand.

## Build commands

Run from the project root:

```bash
cd /media/kapil-dev-pal/7a280d65-6fba-42c4-8b08-ad8764f0ddaf1/school/calander

# 1. Install JS dependencies (first time, or after package.json changes)
npm install

# 2. Regenerate the native android/ project from app.json + plugins
npx expo prebuild --platform android --clean

# 3. Build the signed release bundle (ARM only: covers real phones, about 2× faster)
cd android
./gradlew bundleRelease -PreactNativeArchitectures=armeabi-v7a,arm64-v8a
#    Or include x86/x86_64 too (emulators, some Chromebooks). Slower:
#    ./gradlew bundleRelease

# 4. The file to upload to Play Console:
ls -lh app/build/outputs/bundle/release/app-release.aab
```

Optional: build an installable APK to test on your phone:
```bash
cd android && ./gradlew assembleRelease
adb install -r app/build/outputs/apk/release/app-release.apk
```

## Verify the signature before uploading

```bash
keytool -printcert -jarfile android/app/build/outputs/bundle/release/app-release.aab | grep -E "Owner|SHA1|SHA256"
```
The SHA-1 must match India Space Hub / Hanuman Chalisa's upload certificate (`18:8D:BB:…:50:7F`).

## Every new release

1. Increase `android.versionCode` (1 → 2 → 3…) and usually `version` (`1.0.0` → `1.0.1`) in `app.json`.
2. Re-run steps 2–3 above.
3. Upload the new `.aab` in Play Console → Release → Production (or Internal testing first).

## Why the namespace differs from the package name

`new` is a reserved Java keyword, so the Android build refuses `new.hindu.calendar` as a code **namespace** ("'new' is a Java keyword"). The **applicationId**, which is the name Google Play and users see, is a separate setting and stays `new.hindu.calendar`. `plugins/withAndroidNamespace.js` puts the internal code under `newhindu.calendar` and leaves the store id alone.

## Troubleshooting

| Problem | Fix |
|---|---|
| `Keystore file ... not found` | The path in `keystore.properties` is wrong, or the drive isn't mounted |
| `Keystore was tampered with, or password was incorrect` | Wrong `storePassword` |
| Play says "signed with the wrong key" | `keyAlias` or keystore differ from India Space Hub's; check with the `keytool` command above |
| `versionCode ... has already been used` | Increase `android.versionCode` in `app.json` and rebuild |
| Out-of-memory during build | Close other apps; `~/.gradle/gradle.properties` already limits workers/RAM |

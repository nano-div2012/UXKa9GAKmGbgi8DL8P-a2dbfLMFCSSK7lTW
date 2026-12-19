# Build APK ZUZU WORLD

## Lewat GitHub (tanpa instal apa pun)
1. Buat repositori baru di github.com, lalu unggah SEMUA isi folder ini (termasuk folder `.github`).
2. Buka tab **Actions** -> **Build APK** -> **Run workflow**.
3. Tunggu sekitar 5-10 menit. Unduh `ZUZU_WORLD_ARM32_ARM64` dari bagian **Artifacts**, ekstrak ZIP-nya, lalu pasang APK di HP.

## Di komputer sendiri
Butuh Node 20, JDK 21, Android Studio.
    npm install && npm run build
    npx cap add android && node scripts/patch-android.mjs
    npx cap sync android
    cd android && ./gradlew assembleRelease
APK: android/app/build/outputs/apk/release/app-release.apk

## APK release
Build kini memakai `assembleRelease` (R8 minify + shrinkResources, ditandatangani debug key agar langsung bisa dipasang).

## APK release dengan kunci sendiri
    keytool -genkey -v -keystore zuzu.jks -alias zuzu -keyalg RSA -keysize 2048 -validity 10000
Isi `signingConfigs` di android/app/build.gradle, lalu `./gradlew assembleRelease`.

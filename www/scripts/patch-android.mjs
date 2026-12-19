// Menyesuaikan proyek Android hasil `cap add android`:
// landscape native, fullscreen imersif, ABI armeabi-v7a + arm64-v8a.
import fs from "fs";
import path from "path";

const root = path.resolve("android");
const manifestPath = path.join(root, "app/src/main/AndroidManifest.xml");
let m = fs.readFileSync(manifestPath, "utf8");
if (!m.includes("screenOrientation")) {
  m = m.replace("<activity", '<activity\n            android:screenOrientation="sensorLandscape"');
}
fs.writeFileSync(manifestPath, m);

const gradlePath = path.join(root, "app/build.gradle");
let g = fs.readFileSync(gradlePath, "utf8");
if (!g.includes("abiFilters")) {
  g = g.replace(/defaultConfig\s*\{/, `defaultConfig {\n        ndk { abiFilters "armeabi-v7a", "arm64-v8a" }`);
}
// Optimasi ukuran: release dengan R8 (minify) + shrinkResources, ditandatangani
// debug key supaya langsung bisa dipasang. Buang file metadata yang tidak dipakai.
if (!g.includes("shrinkResources")) {
  g = g.replace(
    /minifyEnabled\s+false/,
    "minifyEnabled true\n            shrinkResources true\n            signingConfig signingConfigs.debug",
  );
  g = g.replace(
    /buildTypes\s*\{/,
    "packaging {\n        resources {\n            excludes += ['DebugProbesKt.bin', 'kotlin-tooling-metadata.json', 'META-INF/*.version']\n        }\n    }\n\n    buildTypes {",
  );
}
fs.writeFileSync(gradlePath, g);

const rulesPath = path.join(root, "app/proguard-rules.pro");
let r = fs.existsSync(rulesPath) ? fs.readFileSync(rulesPath, "utf8") : "";
if (!r.includes("com.getcapacitor")) {
  r += "\n-keep class com.getcapacitor.** { *; }\n-keep class com.zuzu.world.** { *; }\n-dontwarn com.getcapacitor.**\n";
  fs.writeFileSync(rulesPath, r);
}

// Game hanya landscape: splash portrait tidak pernah dipakai, buang dari APK.
const resDir = path.join(root, "app/src/main/res");
if (fs.existsSync(path.join(resDir, "drawable/splash.png"))) {
  for (const d of fs.readdirSync(resDir)) {
    if (d.startsWith("drawable-port-")) fs.rmSync(path.join(resDir, d), { recursive: true, force: true });
  }
}

const javaDir = path.join(root, "app/src/main/java/com/zuzu/world");
fs.mkdirSync(javaDir, { recursive: true });
fs.writeFileSync(
  path.join(javaDir, "MainActivity.java"),
  `package com.zuzu.world;

import android.os.Bundle;
import android.view.View;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        hideSystemUi();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemUi();
    }

    private void hideSystemUi() {
        View decor = getWindow().getDecorView();
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), decor);
        c.hide(WindowInsetsCompat.Type.systemBars());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
    }
}
`
);
console.log("Android project dipatch: landscape, fullscreen, ABI arm32+arm64, release R8+shrink");

# Android: APK dan AAB

Diperiksa di dokumentasi resmi pada 2026-12-23. Kebijakan dan versi sering berubah, jadi buka lagi tautannya sebelum rilis dan catat sebagai `S-xx`.

## Format
| Tujuan | Format |
| --- | --- |
| Dibagikan langsung, internal, tugas kuliah | `.apk` |
| Google Play | `.aab`. Wajib untuk aplikasi baru sejak Agustus 2021. AAB tidak bisa dipasang langsung di perangkat. |

## Aturan yang memengaruhi rencana
- **Verifikasi developer.** Berlaku di Indonesia, Brasil, Singapura, dan Thailand sejak 30 September 2026 untuk perangkat Android bersertifikat. Nama paket dan kunci penandatanganan harus didaftarkan oleh developer. APK yang belum terdaftar masih bisa dipasang lewat ADB, atau lewat *advanced flow* di perangkat pengguna yang punya masa tunggu.
- **Limited distribution account.** Gratis, tanpa KTP, sampai 50 perangkat. Tetap butuh akun Google dengan verifikasi 2 langkah dan profil pembayaran. Cocok untuk tugas kuliah dan uji coba kecil.
- **Target API di Google Play.** Aplikasi baru dan pembaruan harus menargetkan Android 16 (API 36) atau lebih baru sejak 31 Agustus 2026. Wear OS, TV, Automotive, dan XR punya batas sendiri.

Bahas jalur distribusi dengan klien di fase 2-3, bukan saat APK sudah jadi.

## Build
| Stack | Uji | Rilis | Lokasi hasil |
| --- | --- | --- | --- |
| Native (Gradle) | `./gradlew assembleDebug` | `./gradlew assembleRelease` atau `bundleRelease` | `<modul>/build/outputs/apk/` atau `bundle/` |
| Flutter | `flutter build apk --debug` | `flutter build apk --split-per-abi` atau `flutter build appbundle` | `build/app/outputs/flutter-apk/` atau `bundle/release/` |
| Expo | `eas build -p android --profile preview` dengan `"buildType": "apk"` di profil itu | `eas build -p android` (default AAB) | Tautan unduhan dari EAS. Build berjalan di cloud dan butuh akun Expo. |

Di Windows, panggil Gradle dengan `.\gradlew.bat`. Untuk stack lain (Tauri, Capacitor, .NET MAUI, Kotlin Multiplatform), cari perintahnya lewat skill `research`.

## Tanda tangan rilis
1. Klien menjalankan sendiri: `keytool -genkey -v -keystore <file>.jks -keyalg RSA -keysize 2048 -validity 10000 -alias <alias>`
2. Hubungkan lewat `signingConfigs` di Gradle dengan password dari file atau environment variable yang tidak di-commit. Pastikan build `release` tidak memakai signing config `debug`.
3. Verifikasi APK: `apksigner verify --print-certs <file>.apk` (ada di folder build-tools Android SDK). `apksigner` tidak bisa menandatangani AAB, jadi biarkan Gradle yang menandatanganinya.

## Uji di perangkat
```
adb devices
adb install -r <file>.apk
adb logcat --pid=<pid aplikasi>
```
Tanpa perangkat fisik, pakai emulator. Uji minimal di versi Android terendah yang didukung dan di versi target.

Screenshot untuk parity check: `adb shell screencap -p /sdcard/s.png`, lalu `adb pull /sdcard/s.png`. Jangan memakai `>` di PowerShell karena bisa merusak file biner.

## Kesalahan umum
- `versionCode` tidak dinaikkan, sehingga pembaruan ditolak.
- Build rilis crash padahal debug normal: periksa aturan R8/ProGuard.
- Aplikasi memanggil `localhost`. Di emulator Android, komputer host adalah `10.0.2.2`. Di perangkat fisik, pakai alamat jaringan atau `adb reverse`.
- API key disimpan di dalam APK. Isi APK bisa dibongkar, jadi rahasia harus tetap di backend.

## Sumber
- https://developer.android.com/build/building-cmdline
- https://developer.android.com/developer-verification/guides
- https://developer.android.com/developer-verification/guides/limited-distribution
- https://support.google.com/googleplay/android-developer/answer/11926878
- https://developer.android.com/guide/app-bundle
- https://docs.flutter.dev/deployment/android
- https://docs.expo.dev/build-reference/apk/

# Memilih stack berdasarkan target

Pakai saat menulis ADR stack. Tabel ini hanya daftar kandidat awal, bukan sumber: dukungan platform, versi, dan lisensi tetap diverifikasi dan dicatat `S-xx`.

| Target | Kandidat yang dibandingkan | Pertimbangan utama |
| --- | --- | --- |
| Android saja | Kotlin + Jetpack Compose, Flutter, React Native (Expo) | Akses fitur native, kemampuan tim |
| Android + iOS | Flutter, React Native (Expo), Kotlin Multiplatform | Build iOS butuh macOS atau layanan build cloud |
| Windows saja | .NET (WPF/WinUI), Tauri, Electron, Python + Qt | Ukuran file, RAM, integrasi OS |
| Windows + macOS + Linux | Tauri, Electron, Flutter, .NET (Avalonia) | Setiap OS perlu diuji sendiri |
| Android + Windows | Flutter, Tauri, .NET MAUI | Tata letak sentuh dan mouse berbeda. Periksa apakah plugin yang dibutuhkan mendukung keduanya |
| Web + aplikasi | PWA, Capacitor (mobile), Tauri/Electron (desktop) | Mungkin cukup PWA jika tidak butuh fitur native atau file APK/EXE |

## Pertanyaan yang harus dijawab ADR
1. Apakah aplikasi terpasang memang diperlukan, atau web/PWA sudah cukup?
2. Fitur native apa yang wajib (kamera, Bluetooth, printer, file lokal), dan apakah stack mendukungnya di **semua** target?
3. Data disimpan lokal, di server, atau keduanya? Jika offline, bagaimana sinkronisasi dan konfliknya?
4. Bagaimana aplikasi sampai ke pengguna dan bagaimana diperbarui? Lihat `references/android.md` dan `references/windows.md` milik skill `release`, terutama verifikasi developer Android dan SmartScreen.
5. Apakah tim punya mesin untuk mem-build dan menguji setiap target?

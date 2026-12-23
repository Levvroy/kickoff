---
name: release
description: Mem-build, mengemas, menandatangani, dan menguji artefak rilis (.apk, .aab, .exe, installer Windows, atau deploy web) untuk proyek kickoff. Gunakan saat klien meminta APK/EXE/installer, saat task pertama proyek mobile/desktop dikerjakan, atau di fase 8 sebelum rilis.
argument-hint: "[android | windows | web] [uji | rilis]"
---

# Build dan rilis artefak

## Menentukan target
1. Baca `targets` dan `distribution` dari `.project/state.md`. Jika kosong, tentukan dari argumen atau ADR stack, lalu isi. Tanya klien hanya jika tetap tidak jelas.
2. Baca panduan target yang relevan saja:
   - `android`: `references/android.md`
   - `windows`: `references/windows.md`
   - `web`: ikuti dokumentasi resmi hosting yang dipilih di ADR. Lanjutkan ke "Pemeriksaan".
   - `ios`, `macos`, `linux`: belum ada panduan bawaan. Cek dulu panduan buatan user dengan `config.mjs path release/<target>`. Jika tidak ada, riset lewat skill `research`, lalu tawarkan menyimpan hasil yang terbukti ke `~/.kickoff/release/<target>.md`.
3. Jalankan `node "${CLAUDE_PLUGIN_ROOT}/scripts/check-env.mjs" <target>` untuk melihat toolchain yang belum terpasang. Jika ada yang kurang, sampaikan apa yang perlu dipasang. Jangan memasang SDK tanpa izin user.

## Dua jenis build
| Jenis | Kapan | Penandatanganan |
| --- | --- | --- |
| `uji` (default) | Task pertama, dan setiap kali perlu mencoba aplikasi | Kunci debug atau tanpa tanda tangan |
| `rilis` | Fase 8, atau saat klien memintanya | Kunci rilis milik klien |

Buat build `uji` yang bisa dipasang **di task implementasi pertama**, walaupun isinya baru satu layar. Masalah SDK, izin, dan pengemasan lebih murah diperbaiki saat kodenya masih sedikit.

## Kunci dan rahasia
- Klien sendiri yang membuat keystore/sertifikat dan mengetik password-nya di terminal. Jangan meminta password lewat chat.
- `.jks`, `.keystore`, `.pfx`, `.p12`, dan `key.properties` masuk `.gitignore` sebelum dibuat.
- Ingatkan klien untuk mencadangkan kunci rilis. Pembaruan aplikasi harus memakai kunci yang sama.

## Pemeriksaan
Build yang berhasil belum berarti aplikasinya jalan. Periksa artefaknya, bukan hasil `dev`:
0. `check-secrets.mjs` tanpa `[RAHASIA]`, dan mode demo tidak aktif di build rilis.
1. File ada, ukurannya wajar, dan versinya benar.
2. Tanda tangan valid (khusus `rilis`).
3. Terpasang dan terbuka di perangkat, emulator, atau mesin **tanpa toolchain development**. Jika lingkungan itu tidak tersedia, tulis bahwa langkah ini belum diuji.
4. Alur utama (UC/REQ Must) jalan di artefak itu, termasuk saat offline jika diwajibkan.
5. Memasang versi baru di atas versi lama tidak menghapus data pengguna (jika sudah pernah dirilis).

## Output
- Catat di `docs/release.md`: versi, tanggal, target, perintah build yang terbukti berhasil, lokasi artefak, SHA-256, hasil pemeriksaan, dan masalah yang diketahui.
- Tulis perintah build di `CLAUDE.md`, dan cara memasangnya di README aplikasi.
- Artefak tidak di-commit. Alur `rpl`: lampirkan di GitHub Release `v9.x` sesuai template 09.
- **Jangan mengunggah ke store, membuat release, atau membuat tag kecuali user memintanya.**

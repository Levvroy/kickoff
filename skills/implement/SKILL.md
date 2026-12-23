---
name: implement
description: Mengimplementasikan satu task/use case dari dokumen kickoff yang sudah disetujui, dengan branching, conventional commit, trace tag, dan test. Gunakan di fase 7 setelah CLAUDE.md dibuat, satu task per sesi.
argument-hint: "[ID task, misalnya T-03 atau UC02]"
---

# Implementasi satu task

## Sebelum mulai
1. Pastikan ini **sesi baru**. Jika percakapan sebelumnya di sesi ini sudah panjang atau membahas task lain, hentikan dan minta user membuka sesi baru (`/clear`), lalu jalankan `/kickoff:implement <task>`.
2. Baca hanya: `CLAUDE.md` (otomatis), `.project/state.md`, `.project/handoff.md`, dan bagian dokumen yang dirujuk task ini (bukan seluruh dokumen).
3. Tentukan task dari argumen atau `current_task`. Jika sudah jelas, jangan minta konfirmasi terpisah: sebutkan task, requirement, dan kriteria selesainya di awal rencana. Jika belum ditentukan, usulkan task berikutnya dari `tasks.md` (industry) atau use case dengan prioritas tertinggi yang belum diimplementasi (rpl).

## Saat mengerjakan
- Buat branch sesuai konvensi di CLAUDE.md. **Jangan commit, push, merge, atau membuat PR kecuali user memintanya.** Default: siapkan perubahan dan usulkan pesan commit.
- Sebelum menulis kode, pisahkan keputusan yang sulit dibatalkan (`references/decisions.md`). Tanyakan maksimal tiga, bersama persetujuan rencana. Tidak ada keputusan seperti itu berarti tidak ada pertanyaan.
- Tulis rencana singkat: task, kriteria selesai, daftar file yang akan diubah, dan pendekatannya. Perubahan kecil langsung dikerjakan setelah rencana ditulis. Untuk perubahan yang lebih besar, minta persetujuan rencana **satu kali**, lalu kerjakan sampai selesai tanpa konfirmasi per langkah.
- Setelah rencana disetujui, efek samping kecil cukup dilaporkan di akhir. Berhenti dan tanya user hanya jika: requirement ambigu atau saling bertentangan, desain tidak bisa diikuti, muncul keputusan sulit dibatalkan yang belum terlihat di awal, atau tindakannya menghapus data atau mengirim sesuatu ke luar mesin ini.
- Library baru: verifikasi versi dan API lewat skill `research` sebelum menambahkannya.
- Perbaikan bug dimulai dari test yang gagal karena bug itu.
- Task pertama juga menyiapkan mode demo dengan data buatan sesuai `docs/scenarios.md`, supaya kondisi kosong, gagal, dan offline bisa dicoba tanpa akun atau layanan asli. Task berikutnya menambahkan kondisi yang relevan.
- Permintaan di luar requirement task: untuk profil dengan `changes.md`, catat sebagai `CR-xx` lewat skill `client` sebelum mengerjakannya.
- Tulis test untuk logika inti, lalu jalankan test. Jangan mengklaim selesai sebelum test benar-benar lulus.
- Aplikasi mobile/desktop: task pertama harus menghasilkan build `uji` yang bisa dipasang (skill `release`). Task yang menyentuh UI, izin, atau penyimpanan dicoba di emulator, perangkat, atau aplikasi desktopnya, bukan hanya lewat unit test. Jika tidak bisa dicoba, tulis bahwa itu belum diuji.
- Tambahkan komentar `trace: UCxx, KFxx, Cxx` di unit yang relevan.
- UI: implementasikan dari token dan komponen sesuai `ui_source`. Setelah selesai, jalankan skill `ui-review`. Jika `ui_source: figma`, lakukan juga parity check (skill `figma-design`, `references/parity.md`).
- Jika ternyata desain tidak bisa diikuti, jangan diam-diam menyimpang. Catat di DPPL B.1 (rpl) atau tech-plan (industry) dan beri tahu user.

## Selesai
1. Jalankan test, lint, dan `node "${CLAUDE_PLUGIN_ROOT}/scripts/check-secrets.mjs" --changed`. Tampilkan hasilnya. Task yang menyentuh login, hak akses, pembayaran, unggahan, atau data pribadi juga diperiksa dengan skill `security` mode `periksa`.
2. Jalankan skill `review`: agen baru meninjau perubahan ini tanpa tahu alasanmu. Perbaiki temuan yang terbukti, lalu ulangi test dan `check-secrets` jika kode berubah.
3. Update status task (`tasks.md` atau tabel di 09-Implementasi) dan `state.md`.
4. Jika profil atau `ai_policy` mewajibkannya, perbarui `docs/AI-Usage.md` sesuai yang benar-benar terjadi.
5. Usulkan pesan commit: `<tipe>(<scope>): <deskripsi> [KFxx]`, ditambah blok `Keputusan:` jika ada. Koreksi user yang berulang di task ini dibawa ke skill `learn`.
6. Laporkan hasilnya: yang dipilih user, yang dipilih agen, dan hasil review. Jika ada keputusan besar, tawarkan `/kickoff:paham` dalam satu kalimat.
7. Jalankan `/kickoff:handoff`, lalu tampilkan pengingat sesi baru untuk task berikutnya.

## Khusus alur rpl (Tugas 9)
Patuhi `docs-rpl/assets/templates/09-Implementasi.md`: kode di `src/`, `src/README.md` dengan isi minimal A.5, `.env.example`, tanpa rahasia di repo publik, release dengan tag `v9.x`. Isi tabel B.5 (traceability kelas ke implementasi) memakai `/kickoff:trace`.

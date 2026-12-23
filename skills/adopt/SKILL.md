---
name: adopt
description: Memahami codebase yang sudah ada sebelum mengubahnya, yaitu memetakan struktur, perintah, risiko, dan utang teknis, lalu memasang kickoff tanpa menulis ulang. Gunakan saat proyek klien atau korporat sudah punya kode.
argument-hint: "[tujuan perubahan]"
---

# Masuk ke proyek yang sudah berjalan

Kode yang ada adalah bukti perilaku saat ini. Pahami dulu, usulkan perubahan kemudian. Jangan menyarankan penulisan ulang hanya karena gayanya berbeda.

## Langkah
1. **Batas.** Baca aturan yang sudah ada (`CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING.md`, README, CI). Aturan repo mengalahkan default kickoff. Pastikan `ai_policy` jelas sebelum membaca kode milik klien.
2. **Peta.** Dari manifest, entry point, dan struktur folder: apa sistem ini, bagian utamanya, data, integrasi, dan cara deploy. Telusuri satu alur utama dari layar sampai database. Baca bagian yang relevan dengan tujuan, tidak perlu semua file.
3. **Kondisi awal.** Jalankan install, build, test, dan lint sebelum mengubah apa pun. Catat hasil aslinya, termasuk yang sudah gagal. Periksa dulu isi script yang bisa menyentuh database atau layanan asli.
4. **Risiko.** Jalankan `check-secrets.mjs`. Lihat area yang sering berubah (`git log`), bagian tanpa test, dan dependensi yang sudah tidak didukung.
5. **Tulis `docs/current-state.md`:** peta, perintah yang terbukti, kondisi awal, konvensi yang dipakai, risiko dengan `file:baris`, dan hal yang belum dipahami. Pisahkan fakta dari dugaan.
6. **Konfirmasi** ke user: apa yang salah dari pemahaman ini, dan perilaku aneh mana yang ternyata disengaja.

## Setelah itu
- Set `mode: existing`. Wawancara hanya membahas perubahan yang diminta. PRD menulis perilaku sekarang, perilaku baru, dan yang tidak boleh berubah.
- Stack mengikuti yang ada. ADR hanya untuk keputusan baru.
- Sebelum mengubah kode tanpa test, tulis test yang mengunci perilaku saat ini di area itu.
- Perbaikan di luar tujuan dicatat sebagai usulan, tidak dikerjakan diam-diam.

---
name: security
description: Merancang dan memeriksa keamanan serta privasi proyek (data, ancaman, rahasia, dependensi, UU PDP). Gunakan di fase arsitektur, saat task menyentuh login, hak akses, pembayaran, unggahan, atau data pribadi, dan sebelum rilis.
argument-hint: "[rancang | periksa]"
---

# Keamanan dan privasi

Tentukan mode dari argumen atau fase: `rancang` di fase 5a, `periksa` di fase 7 dan 8.

## Rancang
1. Isi `data_class` di `state.md` dari data yang benar-benar disimpan:
   - `publik`: tidak ada kerugian jika bocor.
   - `internal`: hanya untuk organisasi klien.
   - `pribadi`: mengenali orang (nama, email, nomor HP, alamat).
   - `sensitif`: kesehatan, biometrik, keuangan pribadi, data anak, kredensial.
2. Tulis `docs/security.md` dari template (`node "${CLAUDE_PLUGIN_ROOT}/scripts/config.mjs" path templates/security`): aset, aliran data, ancaman `THR-xx`, dan mitigasinya. Pakai `references/threat-checklist.md` untuk mencari yang terlewat.
3. Setiap ancaman berdampak tinggi punya mitigasi yang menjadi NFR/KNF atau task, atau tercatat siapa yang menerima risikonya. Ancaman tanpa tindak lanjut belum selesai.
4. Ada data pribadi: baca `references/privacy-id.md`.
5. Bobot `ringkas`: cukup bagian aset, aliran data, dan ancaman berdampak tinggi.

Tulis ancaman yang nyata untuk proyek ini. Landing page statis tidak butuh dua puluh ancaman.

## Periksa
1. Jalankan `node "${CLAUDE_PLUGIN_ROOT}/scripts/check-secrets.mjs"`. `[RAHASIA]` harus diselesaikan. `[CEK]` dinilai satu per satu.
2. Audit dependensi dengan alat bawaan ekosistemnya. Laporkan celah yang bisa terjangkau dari aplikasi, bukan hanya jumlahnya.
3. Cocokkan setiap `THR-xx` dengan kode dan test. Kolom bukti berisi `file:baris` atau nama test.
4. Uji hak akses dari sisi server: pengguna A meminta data pengguna B, dan peran rendah memanggil aksi admin.
5. Laporkan: temuan, dampak, bukti, perbaikan. Jika tidak ada temuan, tulis itu beserta apa saja yang diperiksa.

Pengujian hanya terhadap sistem milik proyek ini, di lingkungan lokal atau uji. Sistem produksi dan layanan pihak ketiga butuh izin tertulis pemiliknya.

## Batas
- Rahasia tidak diminta lewat chat dan tidak ditulis di dokumen. User mengisinya sendiri di `.env` atau secret store.
- Jika rahasia pernah di-push, anggap bocor: kunci harus diganti oleh pemiliknya.
- Hasil skill ini bukan pentest dan bukan nasihat hukum. Untuk data sensitif atau sistem korporat, sarankan peninjau ahli.
- Repo publik: tawarkan `SECURITY.md` dari `templates/SECURITY-policy`, dan pastikan `.project/` tidak ikut terbit jika berisi ucapan atau data klien.

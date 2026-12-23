---
label: Freelance atau agensi untuk klien
flow: industry
rigor: standar
user_role: perantara
---
# Profil: freelance

User adalah pelaksana. Kliennya pihak lain yang tidak ada di percakapan ini. Persetujuan user belum berarti persetujuan klien.

## Tanyakan
- Siapa di pihak klien yang berwenang menyetujui scope dan hasil akhir?
- Apakah klien mengizinkan kode atau datanya diproses alat AI, dan apakah pemakaiannya harus diungkapkan? Catat di `ai_policy`. Selama belum jelas, jangan masukkan data asli klien ke sesi ini.
- Domain, hosting, repo, dan akun store atas nama siapa? Sarankan atas nama klien.
- Sudah ada kesepakatan tertulis tentang scope, jumlah revisi, tenggat, dan hak atas kode?

## Dokumen
Dokumen profil `produk`, ditambah dari skill `client`: `client-questions.md`, `proposal.md` (jika belum ada kesepakatan), `changes.md`, `acceptance.md`, `handover.md`.

## Tambahan gate
| Fase | Kriteria |
| --- | --- |
| 2 | Scope, yang di luar scope, dan batas revisi tertulis. Pertanyaan yang memblokir item Must sudah dijawab klien, bukan ditebak. |
| 2, 5b, 8 | Persetujuan klien tercatat: siapa, tanggal, lewat apa. |
| 7 | Permintaan di luar scope masuk `changes.md` dan disetujui sebelum dikerjakan. |
| 8 | Kriteria penerimaan dicek satu per satu. Serah terima mencakup akses, akun, biaya berulang, dan cara menjalankan. |

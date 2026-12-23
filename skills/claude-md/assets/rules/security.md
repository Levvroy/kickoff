---
paths:
  - "src/**"
---
# Aturan keamanan
- Server memeriksa hak akses dan kepemilikan data di setiap permintaan. Menyembunyikan tombol bukan pengaman.
- Validasi input di batas sistem. Query memakai parameter, bukan gabungan string.
- Rahasia tidak ada di kode klien, log, atau pesan error. Data pribadi tidak masuk log.
- Data uji selalu buatan. Email memakai `@example.com`.
- Perubahan pada {{login, hak akses, pembayaran, unggahan}} disertai test untuk akses yang harus ditolak.

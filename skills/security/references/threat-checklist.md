# Checklist ancaman

Pancingan untuk menemukan ancaman, bukan daftar yang harus diisi semua. Kategori lengkap: [OWASP Top 10:2025](https://owasp.org/Top10/2025/). Untuk persyaratan yang bisa diuji: [OWASP ASVS 5.0](https://github.com/OWASP/ASVS/tree/v5.0.0). Menurut OWASP, L1 titik awal, L2 cocok untuk sebagian besar aplikasi, L3 untuk jaminan tinggi.

| Area | Pertanyaan |
| --- | --- |
| Hak akses | Apakah server memeriksa kepemilikan data di setiap permintaan, bukan hanya menyembunyikan tombol? |
| Login dan sesi | Bagaimana reset password, pembatasan percobaan, masa berlaku sesi, dan logout? Pakai layanan atau library yang matang? |
| Input | Adakah input yang masuk ke SQL, HTML, perintah shell, path file, atau URL yang diambil server? |
| Unggahan | Tipe, ukuran, nama file, tempat simpan, dan siapa yang boleh mengunduh? |
| Konfigurasi | Mode debug, akun bawaan, CORS, header, dan bucket publik di produksi? |
| Dependensi dan build | Lockfile ada? Siapa bisa mengubah pipeline atau kunci rilis? |
| Rahasia | Adakah kunci di aplikasi klien (web, APK, EXE)? Semua yang dikirim ke pengguna bisa dibaca. |
| Pembayaran | Status bayar ditentukan server dari webhook yang diverifikasi? Aman jika webhook datang dua kali? |
| Log | Kejadian penting tercatat tanpa password, token, atau data pribadi? |
| Kegagalan | Saat layanan pendukung mati, apakah sistem menolak akses atau malah membukanya? |
| Penyalahgunaan | Spam, scraping, dan biaya pihak ketiga (SMS, email, AI) yang bisa dibuat membengkak? |
| Fitur AI | Teks dari pengguna atau dokumen bisa menjadi instruksi? Tool apa yang bisa dipanggil model, dan siapa yang menyetujui? |
| Aplikasi terpasang | Data lokal terenkripsi? Pembaruan diverifikasi? Komponen Android yang diekspor seperlunya? |
